// Wrong Galaxy — Firebase Auth & Private Cloud Progress Sync
// Uses Firebase v11 modular ES CDN (zero build step, works directly on GitHub Pages).
// Gracefully falls back to local Guest mode if offline or CDN is unreachable.

import { firebaseConfig } from './firebase_config.js?v=2';

const FB_VER = '11.1.0';
let fb = null; // { app, auth, db, fns }
let currentUser = null;
let cloudProfile = null;
let authReady = false;
let saveTimer = null;
let onProgressCb = null;

async function ensureFirebase() {
  if (fb) return fb;
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`)
  ]);
  const app = appMod.initializeApp(firebaseConfig);
  const auth = authMod.getAuth(app);
  const db = fsMod.getFirestore(app);
  fb = { app, auth, db, authMod, fsMod };
  return fb;
}

const WG_NAME_KEY_DB = 'wg_auth_crypto';
const WG_NAME_KEY_STORE = 'keys';
const WG_NAME_KEY_ID = 'player_name_aes_gcm';

function openCryptoDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(WG_NAME_KEY_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(WG_NAME_KEY_STORE)) {
        db.createObjectStore(WG_NAME_KEY_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getOrCreateNameKey() {
  const db = await openCryptoDb();
  const existing = await new Promise((resolve, reject) => {
    const tx = db.transaction(WG_NAME_KEY_STORE, 'readonly');
    const store = tx.objectStore(WG_NAME_KEY_STORE);
    const req = store.get(WG_NAME_KEY_ID);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
  if (existing) return existing;

  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
  await new Promise((resolve, reject) => {
    const tx = db.transaction(WG_NAME_KEY_STORE, 'readwrite');
    const store = tx.objectStore(WG_NAME_KEY_STORE);
    const req = store.put(key, WG_NAME_KEY_ID);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
  return key;
}

function bytesToB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function encryptName(plainText) {
  const key = await getOrCreateNameKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder().encode(plainText);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc);
  return JSON.stringify({
    v: 1,
    iv: bytesToB64(iv),
    ct: bytesToB64(new Uint8Array(ct))
  });
}

async function decryptName(payload) {
  const parsed = JSON.parse(payload);
  if (!parsed || parsed.v !== 1 || !parsed.iv || !parsed.ct) return '';
  const key = await getOrCreateNameKey();
  const iv = b64ToBytes(parsed.iv);
  const ct = b64ToBytes(parsed.ct);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return new TextDecoder().decode(pt);
}

async function setLocalName(name) {
  try {
    if (name && name.trim()) {
      const enc = await encryptName(name.trim());
      localStorage.setItem('wg_player_name', enc);
    } else {
      localStorage.removeItem('wg_player_name');
    }
  } catch (_) {
    try { localStorage.removeItem('wg_player_name'); } catch (_) {}
  }
}
export async function getPlayerName() {
  const live = cloudProfile?.username || currentUser?.displayName || '';
  if (live && live.trim()) return live.trim();
  try {
    const saved = localStorage.getItem('wg_player_name');
    if (saved && saved.trim()) {
      const dec = await decryptName(saved);
      if (dec && dec.trim()) return dec.trim();
    }
  } catch (_) {}
  return 'Kael';
}

function getLocalCh1() {
  try { return localStorage.getItem('wg_ch1_cleared') === '1'; } catch (_) { return false; }
}
function setLocalCh1(val) {
  try { if (val) localStorage.setItem('wg_ch1_cleared', '1'); } catch (_) {}
}
function getLocalCh2() {
  try { return localStorage.getItem('wg_ch2_cleared') === '1'; } catch (_) { return false; }
}
function setLocalCh2(val) {
  try { if (val) localStorage.setItem('wg_ch2_cleared', '1'); } catch (_) {}
}

function friendlyErr(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'Incorrect email or password.';
  if (code.includes('email-already-in-use')) return 'That email already has an account — switch to Sign In.';
  if (code.includes('weak-password')) return 'Password must be at least 6 characters.';
  if (code.includes('invalid-email')) return 'Please enter a valid email address.';
  if (code.includes('operation-not-allowed')) return 'Enable this sign-in method in Firebase Console → Security → Authentication.';
  if (code.includes('popup-closed-by-user')) return 'Google sign-in window closed.';
  if (code.includes('requires-recent-login')) return 'Please sign out and sign back in, then try deleting your account again.';
  if (code.includes('network')) return 'Network offline — continuing in local Guest mode.';
  return err?.message || 'Could not reach Firebase right now.';
}

async function syncUserDoc(user, extraUsername = '') {
  if (!fb || !user) return null;
  const { doc, getDoc, setDoc, serverTimestamp } = fb.fsMod;
  const ref = doc(fb.db, 'users', user.uid);
  let data = null;
  try {
    const snap = await getDoc(ref);
    data = snap.exists() ? snap.data() : null;
  } catch (e) {
    // Firestore DB may not be created or rules not published yet — fail gracefully without breaking login!
    console.warn('[WG Auth] Firestore read skipped:', e?.code || e?.message);
    return null;
  }

  const localCh1 = getLocalCh1();
  const localCh2 = getLocalCh2();
  const ch1 = Boolean(data?.completed?.ch1 || data?.maxChapter >= 2 || localCh1);
  const ch2 = Boolean(data?.completed?.ch2 || data?.maxChapter >= 3 || localCh2);
  const maxChapter = ch2 ? 3 : (ch1 ? 2 : 1);
  const username = data?.username || extraUsername || user.displayName || (user.email ? user.email.split('@')[0] : 'Kael');
  await setLocalName(username);

  if (ch1) setLocalCh1(true);
  if (ch2) setLocalCh2(true);

  const merged = {
    username,
    maxChapter,
    completed: { ...(data?.completed || {}), ch1, ch2 },
    choices: data?.choices || {},
    settings: data?.settings || null,
    updatedAt: serverTimestamp()
  };

  try {
    await setDoc(ref, merged, { merge: true });
  } catch (e) {
    console.warn('[WG Auth] Firestore write skipped:', e?.code || e?.message);
  }
  cloudProfile = merged;
  if (onProgressCb) onProgressCb({ user, profile: merged });
  return merged;
}

export async function saveCloudProgress(patch = {}, immediate = false) {
  if (patch.ch1Cleared) setLocalCh1(true);
  if (patch.ch2Cleared) setLocalCh2(true);
  if (!fb || !currentUser) return;

  const commit = async () => {
    try {
      const { doc, setDoc, serverTimestamp } = fb.fsMod;
      const ref = doc(fb.db, 'users', currentUser.uid);
      const ch1 = Boolean(patch.ch1Cleared || cloudProfile?.completed?.ch1 || getLocalCh1());
      const ch2 = Boolean(patch.ch2Cleared || cloudProfile?.completed?.ch2 || getLocalCh2());
      const payload = { updatedAt: serverTimestamp() };
      if (patch.ch1Cleared || patch.ch2Cleared) {
        payload.completed = { ...(cloudProfile?.completed || {}), ch1, ch2 };
        payload.maxChapter = ch2 ? 3 : (ch1 ? 2 : 1);
      }
      if (patch.choice) {
        payload.choices = { ...(cloudProfile?.choices || {}), ...patch.choice };
      }
      if (patch.settings) {
        payload.settings = patch.settings;
      }
      await setDoc(ref, payload, { merge: true });
      cloudProfile = { ...(cloudProfile || {}), ...payload };
    } catch (e) {
      console.warn('[WG Auth] Cloud save skipped:', e?.code || e?.message);
    }
  };

  if (immediate) {
    clearTimeout(saveTimer);
    await commit();
  } else {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(commit, 650); // debounce sliders to save Firestore writes!
  }
}

export function getAuthState() {
  return { user: currentUser, profile: cloudProfile, ready: authReady };
}

export function mountAuthUI({ onProgress } = {}) {
  onProgressCb = onProgress || null;

  const style = document.createElement('style');
  style.textContent = `
    #wg-auth-pill {
      position: fixed; top: 10px; right: 12px; z-index: 15;
      display: flex; align-items: center; gap: 6px;
      padding: 5px 11px; border-radius: 99px;
      font: 700 10.5px ui-monospace, Menlo, Consolas, monospace;
      background: rgba(8, 13, 22, 0.84); border: 1px solid rgba(199, 158, 255, 0.44);
      color: #e6d7ff; cursor: pointer; backdrop-filter: blur(8px);
      letter-spacing: 0.06em;
    }
    #wg-auth-pill:hover { border-color: #62f5c8; color: #8affdc; }
    #wg-auth-pill .dot { width: 7px; height: 7px; border-radius: 50%; background: #8c98a8; }
    #wg-auth-pill.signed-in .dot { background: #62f5c8; box-shadow: 0 0 8px #62f5c8; }
    #wg-auth-pill.hidden { display: none !important; }
    #wg-auth-modal {
      position: fixed; inset: 0; z-index: 45;
      display: flex; align-items: center; justify-content: center;
      padding: 16px; background: rgba(3, 5, 11, 0.84); backdrop-filter: blur(8px);
    }
    #wg-auth-modal.hidden { display: none !important; }
    .wg-auth-sheet {
      width: min(440px, 100%); padding: 20px 22px; border-radius: 10px;
      background: rgba(8, 12, 22, 0.96); border: 1px solid rgba(199, 158, 255, 0.42);
      box-shadow: 0 0 46px rgba(120, 72, 255, 0.18); color: #e2ebf2;
      font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
    }
    .wg-auth-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .wg-auth-head h2 { margin: 2px 0 0; font-size: 17px; letter-spacing: 0.1em; }
    .wg-auth-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px; }
    .wg-auth-tabs button.active { border-color: #62f5c8; color: #62f5c8; background: rgba(14, 42, 38, 0.85); }
    .wg-auth-field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 10px; font-size: 11px; color: #c7d5e2; }
    .wg-auth-field input {
      width: 100%; padding: 9px 11px; border-radius: 6px; font: 13px system-ui, sans-serif;
      background: rgba(4, 9, 16, 0.92); border: 1px solid rgba(145, 185, 210, 0.30); color: #fff;
    }
    .wg-auth-field input:focus { outline: none; border-color: #62f5c8; }
    .wg-pw-wrap { position: relative; display: flex; align-items: center; overflow: hidden; border-radius: 6px; }
    .wg-pw-wrap input { padding-right: 46px; position: relative; z-index: 1; background: rgba(4, 9, 16, 0.92); }
    /* Sweeping sci-fi torchlight cone shining LEFT across the password field when eye is open! */
    .wg-pw-beam {
      position: absolute; top: 0; bottom: 0; right: 34px; left: 0;
      pointer-events: none; z-index: 2; opacity: 0;
      transform-origin: right center; transform: scaleX(0.15);
      background: linear-gradient(270deg, rgba(110, 248, 224, 0.34) 0%, rgba(190, 245, 255, 0.14) 52%, transparent 98%);
      clip-path: polygon(100% 34%, 0% 0%, 0% 100%, 100% 66%);
      transition: opacity 0.28s ease, transform 0.32s cubic-bezier(0.22, 0.85, 0.3, 1);
    }
    .wg-pw-wrap.lit .wg-pw-beam { opacity: 1; transform: scaleX(1); animation: wgTorchPulse 1.8s infinite ease-in-out; }
    @keyframes wgTorchPulse {
      0%, 100% { filter: brightness(0.92); }
      50%      { filter: brightness(1.22); }
    }
    .wg-pw-wrap.lit input { border-color: #62f5c8; text-shadow: 0 0 8px rgba(130, 255, 232, 0.42); }
    .wg-eye-btn {
      position: absolute; right: 5px; z-index: 3;
      width: 34px; height: 28px; padding: 0;
      display: flex; align-items: center; justify-content: center;
      background: transparent; border: none; border-radius: 5px; cursor: pointer;
    }
    .wg-eye-btn:hover { background: rgba(98, 245, 200, 0.12); }
    .wg-eye-lid { transition: transform 0.26s cubic-bezier(0.2, 0.9, 0.3, 1); transform-box: fill-box; transform-origin: center; }
    .wg-eye-btn .iris { transition: transform 0.28s ease, opacity 0.22s ease; transform-box: fill-box; transform-origin: center; opacity: 0.28; }
    .wg-eye-btn .slit { transition: opacity 0.2s ease; opacity: 0.85; }
    .wg-eye-btn.open .lid-top { transform: translateY(-6.5px); }
    .wg-eye-btn.open .lid-bot { transform: translateY(6.5px); }
    .wg-eye-btn.open .iris { opacity: 1; animation: wgIrisScan 2.6s infinite ease-in-out; }
    .wg-eye-btn.open .slit { opacity: 0; }
    @keyframes wgIrisScan {
      0%, 100% { transform: translateX(-1.4px) scale(1); }
      50%      { transform: translateX(1.4px) scale(1.06); }
    }
    .wg-auth-msg { min-height: 18px; font-size: 11.5px; margin: 4px 0 10px; color: #ffb469; font-family: system-ui, sans-serif; }
    .wg-auth-msg.ok { color: #62f5c8; }
    .wg-auth-msg.err { color: #ff7a7a; }
    .wg-auth-prof { padding: 10px 12px; border-radius: 8px; background: rgba(12, 20, 32, 0.82); border: 1px solid rgba(99,216,196,0.28); margin-bottom: 12px; font-size: 12px; line-height: 1.65; }
    .wg-auth-prof b { color: #62f5c8; }
    .wg-auth-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .wg-link-btn { background: none; border: none; color: #c79eff; font-size: 11px; padding: 2px 0; text-decoration: underline; cursor: pointer; }
  `;
  document.head.appendChild(style);

  const pill = document.createElement('button');
  pill.id = 'wg-auth-pill';
  pill.innerHTML = `<span class="dot"></span><span id="wg-auth-pill-txt">Sign In / Save Progress</span>`;
  document.body.appendChild(pill);

  const modal = document.createElement('div');
  modal.id = 'wg-auth-modal';
  modal.className = 'hidden';
  modal.innerHTML = `
    <div class="wg-auth-sheet">
      <div class="wg-auth-head">
        <div>
          <div style="font-size:9.5px;letter-spacing:.18em;color:#c79eff;text-transform:uppercase">Wrong Galaxy · Pilot Account</div>
          <h2 id="wg-auth-title">SIGN IN</h2>
        </div>
        <button id="wg-auth-x" title="Close">✕</button>
      </div>

      <div id="wg-auth-logged-out">
        <div class="wg-auth-tabs">
          <button id="wg-tab-in" class="active">Sign In</button>
          <button id="wg-tab-up">Create Account</button>
        </div>
        <form id="wg-auth-form">
          <div class="wg-auth-field hidden" id="wg-user-wrap">
            <label>Pilot Callsign / Username</label>
            <input type="text" id="wg-in-user" placeholder="e.g. Kael-04" maxlength="24">
          </div>
          <div class="wg-auth-field">
            <label>Email</label>
            <input type="email" id="wg-in-email" required placeholder="pilot@example.com" autocomplete="email">
          </div>
          <div class="wg-auth-field">
            <label>Password</label>
            <div class="wg-pw-wrap" id="wg-pw-wrap">
              <input type="password" id="wg-in-pass" required minlength="6" placeholder="Min. 6 characters" autocomplete="current-password">
              <div class="wg-pw-beam" aria-hidden="true"></div>
              <button type="button" class="wg-eye-btn" id="wg-eye-btn" title="Show / Hide Password" aria-label="Toggle password visibility">
                <svg viewBox="0 0 36 22" width="28" height="18">
                  <path d="M2 11 Q18 1 34 11 Q18 21 2 11 Z" fill="#07131a" stroke="#62f5c8" stroke-width="1.5"/>
                  <g class="iris">
                    <circle cx="18" cy="11" r="5.6" fill="none" stroke="#62f5c8" stroke-width="1.6" stroke-dasharray="4 2"/>
                    <circle cx="18" cy="11" r="2.7" fill="#9effe8"/>
                    <circle cx="16.8" cy="9.8" r="0.9" fill="#ffffff"/>
                  </g>
                  <rect class="wg-eye-lid lid-top" x="2" y="1" width="32" height="10" rx="2" fill="#17212e" stroke="#475c74" stroke-width="0.9"/>
                  <rect class="wg-eye-lid lid-bot" x="2" y="11" width="32" height="10" rx="2" fill="#17212e" stroke="#475c74" stroke-width="0.9"/>
                  <line class="slit" x1="8" y1="11" x2="28" y2="11" stroke="#c79eff" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="wg-auth-msg" id="wg-auth-msg"></div>
          <button type="submit" id="wg-auth-submit" class="primary" style="width:100%;margin-bottom:8px">Sign In</button>
        </form>
        <button id="wg-auth-google" style="width:100%;margin-bottom:10px">Continue with Google</button>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <button type="button" id="wg-auth-forgot" class="wg-link-btn">Forgot password?</button>
          <button type="button" id="wg-auth-guest" class="wg-link-btn" style="color:#9eb6cc">Play as Guest (local only)</button>
        </div>
      </div>

      <div id="wg-auth-logged-in" class="hidden">
        <div class="wg-auth-prof" id="wg-auth-prof"></div>
        <div class="wg-auth-msg" id="wg-auth-msg-in"></div>
        <div class="wg-auth-row">
          <button id="wg-auth-logout" style="flex:1">Log Out</button>
          <button id="wg-auth-delete" style="border-color:rgba(255,96,96,0.55);color:#ff9494">Delete Account</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let mode = 'signin'; // signin | signup
  const msgEl = modal.querySelector('#wg-auth-msg');
  const msgIn = modal.querySelector('#wg-auth-msg-in');
  const setMsg = (el, text, cls = '') => { el.textContent = text; el.className = 'wg-auth-msg ' + cls; };

  function renderPill() {
    const txt = pill.querySelector('#wg-auth-pill-txt');
    if (currentUser) {
      pill.classList.add('signed-in');
      txt.textContent = cloudProfile?.username || currentUser.displayName || currentUser.email?.split('@')[0] || 'Pilot';
    } else {
      pill.classList.remove('signed-in');
      txt.textContent = 'Sign In / Save Progress';
    }
  }

  function renderModal() {
    const loggedOut = modal.querySelector('#wg-auth-logged-out');
    const loggedIn = modal.querySelector('#wg-auth-logged-in');
    const title = modal.querySelector('#wg-auth-title');
    if (currentUser) {
      loggedOut.classList.add('hidden');
      loggedIn.classList.remove('hidden');
      title.textContent = 'YOUR ACCOUNT';
      const ch1 = cloudProfile?.completed?.ch1 || getLocalCh1();
      const ch2 = cloudProfile?.completed?.ch2 || getLocalCh2();
      modal.querySelector('#wg-auth-prof').innerHTML =
        `Pilot: <b>${cloudProfile?.username || currentUser.displayName || 'Pilot'}</b><br>` +
        `Email: ${currentUser.email || '—'}<br>` +
        `Chapter I: <b>${ch1 ? '✓ Cleared' : 'In Progress'}</b> · Chapter II: <b>${ch2 ? '✓ Cleared' : (ch1 ? 'Unlocked' : '🔒 Locked')}</b>`;
    } else {
      loggedOut.classList.remove('hidden');
      loggedIn.classList.add('hidden');
      title.textContent = mode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN';
      modal.querySelector('#wg-tab-in').classList.toggle('active', mode === 'signin');
      modal.querySelector('#wg-tab-up').classList.toggle('active', mode === 'signup');
      modal.querySelector('#wg-user-wrap').classList.toggle('hidden', mode !== 'signup');
      modal.querySelector('#wg-auth-submit').textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
    }
  }

  function open() { setMsg(msgEl, ''); setMsg(msgIn, ''); renderModal(); modal.classList.remove('hidden'); }
  function close() { modal.classList.add('hidden'); }
  pill.addEventListener('click', open);
  const pwWrap = modal.querySelector('#wg-pw-wrap');
  const pwInput = modal.querySelector('#wg-in-pass');
  const eyeBtn = modal.querySelector('#wg-eye-btn');
  eyeBtn.addEventListener('click', () => {
    const show = pwInput.type === 'password';
    pwInput.type = show ? 'text' : 'password';
    eyeBtn.classList.toggle('open', show);
    pwWrap.classList.toggle('lit', show);
    pwInput.focus();
  });
  modal.querySelector('#wg-auth-x').addEventListener('click', () => {
    pwInput.type = 'password'; eyeBtn.classList.remove('open'); pwWrap.classList.remove('lit');
    close();
  });
  modal.querySelector('#wg-auth-guest').addEventListener('click', () => {
    pwInput.type = 'password'; eyeBtn.classList.remove('open'); pwWrap.classList.remove('lit');
    close();
  });
  modal.querySelector('#wg-tab-in').addEventListener('click', () => { mode = 'signin'; setMsg(msgEl, ''); renderModal(); });
  modal.querySelector('#wg-tab-up').addEventListener('click', () => { mode = 'signup'; setMsg(msgEl, ''); renderModal(); });

  modal.querySelector('#wg-auth-form').addEventListener('submit', async e => {
    e.preventDefault();
    const email = modal.querySelector('#wg-in-email').value.trim();
    const pass = modal.querySelector('#wg-in-pass').value;
    const uname = modal.querySelector('#wg-in-user').value.trim();
    setMsg(msgEl, 'Connecting to Firebase…');
    try {
      const f = await ensureFirebase();
      if (mode === 'signup') {
        const cred = await f.authMod.createUserWithEmailAndPassword(f.auth, email, pass);
        if (uname) await f.authMod.updateProfile(cred.user, { displayName: uname }).catch(() => {});
        await syncUserDoc(cred.user, uname);
        setMsg(msgEl, 'Account created & progress synced!', 'ok');
      } else {
        const cred = await f.authMod.signInWithEmailAndPassword(f.auth, email, pass);
        await syncUserDoc(cred.user);
        setMsg(msgEl, 'Signed in & progress synced!', 'ok');
      }
      renderPill();
      setTimeout(close, 500);
    } catch (err) {
      setMsg(msgEl, friendlyErr(err), 'err');
    }
  });

  modal.querySelector('#wg-auth-google').addEventListener('click', async () => {
    setMsg(msgEl, 'Opening Google sign-in…');
    try {
      const f = await ensureFirebase();
      const provider = new f.authMod.GoogleAuthProvider();
      const cred = await f.authMod.signInWithPopup(f.auth, provider);
      await syncUserDoc(cred.user);
      renderPill();
      setTimeout(close, 400);
    } catch (err) {
      setMsg(msgEl, friendlyErr(err), 'err');
    }
  });

  modal.querySelector('#wg-auth-forgot').addEventListener('click', async () => {
    const email = modal.querySelector('#wg-in-email').value.trim();
    if (!email) { setMsg(msgEl, 'Type your email above first, then click Forgot password.', 'err'); return; }
    try {
      const f = await ensureFirebase();
      await f.authMod.sendPasswordResetEmail(f.auth, email);
      setMsg(msgEl, 'Password reset email sent! Check your inbox.', 'ok');
    } catch (err) {
      setMsg(msgEl, friendlyErr(err), 'err');
    }
  });

  modal.querySelector('#wg-auth-logout').addEventListener('click', async () => {
    try {
      const f = await ensureFirebase();
      await f.authMod.signOut(f.auth);
      currentUser = null; cloudProfile = null;
      setLocalName('');
      if (onProgressCb) onProgressCb({ user: null, profile: null });
      renderPill(); renderModal();
    } catch (err) {
      setMsg(msgIn, friendlyErr(err), 'err');
    }
  });

  modal.querySelector('#wg-auth-delete').addEventListener('click', async () => {
    if (!currentUser) return;
    if (!confirm('Permanently delete your Wrong Galaxy account and cloud save? This cannot be undone.')) return;
    try {
      const f = await ensureFirebase();
      const uid = currentUser.uid;
      try { await f.fsMod.deleteDoc(f.fsMod.doc(f.db, 'users', uid)); } catch (_) {}
      await f.authMod.deleteUser(currentUser);
      currentUser = null; cloudProfile = null;
      setLocalName('');
      if (onProgressCb) onProgressCb({ user: null, profile: null });
      renderPill(); renderModal();
    } catch (err) {
      setMsg(msgIn, friendlyErr(err), 'err');
    }
  });

  // Boot Firebase auth listener gracefully (non-blocking — never stalls offline gameplay!)
  ensureFirebase().then(f => {
    f.authMod.onAuthStateChanged(f.auth, async user => {
      authReady = true;
      currentUser = user;
      if (user) {
        await syncUserDoc(user);
      } else {
        cloudProfile = null;
        setLocalName('');
        if (onProgressCb) onProgressCb({ user: null, profile: null });
      }
      renderPill();
    });
  }).catch(() => {
    authReady = true;
    pill.title = 'Offline — using local guest save';
  });

  return {
    open,
    close,
    setPillVisible: show => pill.classList.toggle('hidden', !show),
    isOpen: () => !modal.classList.contains('hidden')
  };
}
