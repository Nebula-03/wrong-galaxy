// Shared Persistent Game Settings for Wrong Galaxy (Chapters I & II)
// - Separate Volume Mixers: Master, Music, SFX/Ship, Voices (saved in localStorage)
// - Remappable Keyboard Controls: click any key button and press a new key!

const STORE_KEY = 'wg_settings_v1';

export const DEFAULT_P1_CUSTOM = {
  suitStyle: 'mechanic', // 'mechanic' | 'scout'
  visor: false,
  hairStyle: 'swept',
  hairColor: '#38424d',
  suitColor: '#d6d8d4',
  panelColor: '#2c4b66',
  accentColor: '#a82d25',
  skinColor: '#c99f85'
};

export const DEFAULT_SETTINGS = {
  characterQuality: 'high',
  p1Custom: { ...DEFAULT_P1_CUSTOM },
  volumes: {
    master: 1.0,
    music: 0.85,
    sfx: 0.9,
    voice: 0.95
  },
  keys: {
    fwd: 'w',
    back: 's',
    left: 'a',
    right: 'd',
    pitchUp: 'arrowup',
    pitchDown: 'arrowdown',
    boost: 'shift',
    brake: ' ',
    interact: 'f',
    vent: 'r',
    sos: 't',
    galaxy: 'g',
    cam: 'c',
    mute: 'm'
  }
};

export const KEY_LABELS = [
  ['fwd',       'Throttle Forward'],
  ['back',      'Throttle Back'],
  ['left',      'Steer / Dodge Left'],
  ['right',     'Steer / Dodge Right'],
  ['pitchUp',   'Pitch Up'],
  ['pitchDown', 'Pitch Down'],
  ['boost',     'Boost / Burn'],
  ['brake',     'Retro-Brake / Stop'],
  ['interact',  'Interact / Drink / Sync'],
  ['vent',      'Coolant / Vent Heat'],
  ['sos',       'SOS Radio (Ch I)'],
  ['galaxy',    'Galaxy Chart (Ch I)'],
  ['cam',       'Exterior Cam (Ch I)'],
  ['mute',      'Mute / Unmute']
];

export function prettyKey(k) {
  if (k === ' ') return 'SPACE';
  if (k === 'arrowup') return '↑';
  if (k === 'arrowdown') return '↓';
  if (k === 'arrowleft') return '←';
  if (k === 'arrowright') return '→';
  if (k === 'shift') return 'SHIFT';
  if (k === 'control') return 'CTRL';
  if (k === 'alt') return 'ALT';
  if (k === 'enter') return 'ENTER';
  return String(k || '').toUpperCase();
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw);
    return {
      characterQuality: ['high', 'medium', 'low'].includes(parsed.characterQuality) ? parsed.characterQuality : 'high',
      p1Custom: { ...DEFAULT_P1_CUSTOM, ...(parsed.p1Custom || {}) },
      volumes: { ...DEFAULT_SETTINGS.volumes, ...(parsed.volumes || {}) },
      keys: { ...DEFAULT_SETTINGS.keys, ...(parsed.keys || {}) }
    };
  } catch (_) {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (_) {}
}

export function resetSettings() {
  const s = structuredClone(DEFAULT_SETTINGS);
  saveSettings(s);
  return s;
}

// Mounts a sleek, shared sci-fi Settings Modal directly onto document.body!
export function mountSettingsUI(settings, { onChange, hasMusic = false } = {}) {
  const style = document.createElement('style');
  style.textContent = `
    #wg-set-modal {
      position: fixed; inset: 0; z-index: 40;
      display: flex; align-items: center; justify-content: center;
      padding: 16px; background: rgba(3, 6, 12, 0.80); backdrop-filter: blur(8px);
    }
    #wg-set-modal.hidden { display: none !important; }
    .wg-set-sheet {
      width: min(680px, 100%); max-height: 90vh; overflow-y: auto;
      padding: 18px 20px; border-radius: 10px;
      background: rgba(8, 13, 22, 0.96); border: 1px solid rgba(99, 216, 196, 0.36);
      box-shadow: 0 0 42px rgba(0, 0, 0, 0.65); color: #e2ebf2;
      font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
    }
    .wg-set-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(145,185,210,0.2); padding-bottom: 10px; margin-bottom: 14px; }
    .wg-set-head h2 { margin: 2px 0 0; font-size: 16px; letter-spacing: 0.1em; }
    .wg-set-eb { font-size: 9.5px; letter-spacing: 0.18em; color: #e2a45e; text-transform: uppercase; }
    .wg-set-sec { margin-bottom: 14px; }
    .wg-set-sec h3 { margin: 0 0 8px; font-size: 11px; letter-spacing: 0.15em; color: #63d8c4; text-transform: uppercase; }
    .wg-vol-row { display: grid; grid-template-columns: 150px 1fr 48px; align-items: center; gap: 10px; margin-bottom: 8px; font-size: 12px; }
    .wg-vol-row input[type=range] { width: 100%; accent-color: #62f5c8; cursor: pointer; }
    .wg-vol-pct { text-align: right; color: #e2a45e; font-weight: 700; }
    .wg-keys-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px 14px; }
    .wg-key-row { display: flex; justify-content: space-between; align-items: center; padding: 5px 8px; border-radius: 6px; background: rgba(14, 22, 34, 0.72); border: 1px solid rgba(145,185,210,0.16); font-size: 11.5px; }
    .wg-key-btn {
      min-width: 68px; text-align: center; padding: 4px 8px; font-size: 11px; font-weight: 700;
      border-radius: 5px; background: rgba(22, 36, 52, 0.92); border: 1px solid rgba(99,216,196,0.42);
      color: #e2ebf2; cursor: pointer;
    }
    .wg-key-btn.listen { border-color: #ffd27a; background: rgba(68, 48, 12, 0.95); color: #ffe4a0; }
    .wg-set-foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-top: 1px solid rgba(145,185,210,0.2); padding-top: 12px; margin-top: 10px; }
    .wg-set-tip { font-size: 11px; color: rgba(210,224,236,0.7); }
    @media (max-width: 620px) { .wg-keys-grid { grid-template-columns: 1fr; } .wg-vol-row { grid-template-columns: 115px 1fr 44px; } }
  `;
  document.head.appendChild(style);

  const modal = document.createElement('div');
  modal.id = 'wg-set-modal';
  modal.className = 'hidden';
  modal.innerHTML = `
    <div class="wg-set-sheet">
      <div class="wg-set-head">
        <div>
          <div class="wg-set-eb">Wrong Galaxy · Shared Preferences</div>
          <h2>AUDIO &amp; KEY CONTROLS</h2>
        </div>
        <button id="wg-set-x" title="Close (Esc)">✕</button>
      </div>

      <div class="wg-set-sec">
        <h3>Character Detail (P2)</h3>
        <div class="wg-vol-row" style="grid-template-columns:150px 1fr">
          <span>Model Quality</span>
          <div style="display:flex;gap:8px">
            <button class="wg-q-btn" data-q="high">High</button>
            <button class="wg-q-btn" data-q="medium">Medium</button>
            <button class="wg-q-btn" data-q="low">Low</button>
          </div>
        </div>
      </div>

      <div class="wg-set-sec">
        <h3>Audio Mixer</h3>
        <div class="wg-vol-row"><span>Master Volume</span><input type="range" id="wg-v-master" min="0" max="100"><span class="wg-vol-pct" id="wg-p-master">100%</span></div>
        <div class="wg-vol-row"><span>${hasMusic ? 'Dramatic Music' : 'Ambient Music'}</span><input type="range" id="wg-v-music" min="0" max="100"><span class="wg-vol-pct" id="wg-p-music">85%</span></div>
        <div class="wg-vol-row"><span>Ship / SFX</span><input type="range" id="wg-v-sfx" min="0" max="100"><span class="wg-vol-pct" id="wg-p-sfx">90%</span></div>
        <div class="wg-vol-row"><span>Dialogue Voices</span><input type="range" id="wg-v-voice" min="0" max="100"><span class="wg-vol-pct" id="wg-p-voice">95%</span></div>
      </div>

      <div class="wg-set-sec">
        <h3>Keypad Controls (Click to Remap)</h3>
        <div class="wg-keys-grid" id="wg-keys-grid"></div>
      </div>

      ${hasMusic ? `<div class="wg-set-sec">
        <h3>Live Companion AI (Optional · Local Only)</h3>
        <div class="wg-vol-row" style="grid-template-columns:150px 1fr auto">
          <span>Gemini API Key</span>
          <input type="password" id="wg-ai-key" placeholder="Optional — stored only in your browser" style="background:rgba(14,22,34,0.92);border:1px solid rgba(99,216,196,0.34);color:#e2ebf2;border-radius:5px;padding:5px 8px;font-size:11px">
          <button id="wg-ai-save" style="padding:5px 10px;font-size:10.5px">Save</button>
        </div>
        <div class="wg-set-tip" id="wg-ai-stat">Leave blank to use the built-in offline emotional companion AI (free).</div>
      </div>` : ''}

      <div class="wg-set-foot">
        <span class="wg-set-tip" id="wg-set-tip">Changes save automatically across Chapters I &amp; II.</span>
        <div style="display:flex;gap:8px">
          <button id="wg-set-reset">Reset Defaults</button>
          <button id="wg-set-done" class="primary" style="padding:7px 16px;font-size:12px">Save &amp; Close</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let listeningAction = null;
  const grid = modal.querySelector('#wg-keys-grid');
  const tip = modal.querySelector('#wg-set-tip');

  function syncUI() {
    modal.querySelectorAll('.wg-q-btn').forEach(btn => {
      const active = btn.dataset.q === (settings.characterQuality || 'high');
      btn.classList.toggle('on', active);
      btn.style.borderColor = active ? '#62f5c8' : 'rgba(99,216,196,0.32)';
      btn.style.color = active ? '#62f5c8' : '#e2ebf2';
    });
    ['master', 'music', 'sfx', 'voice'].forEach(k => {
      const pct = Math.round((settings.volumes[k] ?? 1) * 100);
      modal.querySelector(`#wg-v-${k}`).value = pct;
      modal.querySelector(`#wg-p-${k}`).textContent = `${pct}%`;
    });
    grid.innerHTML = '';
    KEY_LABELS.forEach(([action, label]) => {
      const row = document.createElement('div');
      row.className = 'wg-key-row';
      const span = document.createElement('span');
      span.textContent = label;
      const btn = document.createElement('button');
      btn.className = 'wg-key-btn' + (listeningAction === action ? ' listen' : '');
      btn.textContent = listeningAction === action ? 'PRESS KEY…' : prettyKey(settings.keys[action]);
      btn.addEventListener('click', () => {
        listeningAction = action;
        tip.textContent = `Press any key for "${label}" (Esc cancels).`;
        syncUI();
      });
      row.append(span, btn);
      grid.appendChild(row);
    });
  }

  modal.querySelectorAll('.wg-q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      settings.characterQuality = btn.dataset.q;
      saveSettings(settings);
      syncUI();
      if (onChange) onChange(settings);
    });
  });

  ['master', 'music', 'sfx', 'voice'].forEach(k => {
    modal.querySelector(`#wg-v-${k}`).addEventListener('input', e => {
      settings.volumes[k] = Number(e.target.value) / 100;
      modal.querySelector(`#wg-p-${k}`).textContent = `${e.target.value}%`;
      saveSettings(settings);
      if (onChange) onChange(settings);
    });
  });

  function close() {
    listeningAction = null;
    tip.textContent = 'Changes save automatically across Chapters I & II.';
    modal.classList.add('hidden');
  }
  function open() {
    syncUI();
    modal.classList.remove('hidden');
  }

  modal.querySelector('#wg-set-x').addEventListener('click', close);
  modal.querySelector('#wg-set-done').addEventListener('click', close);
  modal.querySelector('#wg-set-reset').addEventListener('click', () => {
    const fresh = resetSettings();
    settings.characterQuality = fresh.characterQuality;
    settings.volumes = fresh.volumes;
    settings.keys = fresh.keys;
    listeningAction = null;
    tip.textContent = 'Restored default volumes & keybinds.';
    syncUI();
    if (onChange) onChange(settings);
  });

  window.addEventListener('keydown', e => {
    if (modal.classList.contains('hidden')) return;
    if (listeningAction) {
      e.preventDefault();
      e.stopPropagation();
      const k = e.key.toLowerCase();
      if (k !== 'escape') {
        settings.keys[listeningAction] = k;
        saveSettings(settings);
        if (onChange) onChange(settings);
        tip.textContent = `Bound "${KEY_LABELS.find(x => x[0] === listeningAction)[1]}" → ${prettyKey(k)}`;
      } else {
        tip.textContent = 'Remap cancelled.';
      }
      listeningAction = null;
      syncUI();
    } else if (e.key.toLowerCase() === 'escape') {
      close();
    }
  }, true);

  const aiKeyInput = modal.querySelector('#wg-ai-key');
  const aiKeySave = modal.querySelector('#wg-ai-save');
  const aiKeyStat = modal.querySelector('#wg-ai-stat');
  if (aiKeyInput && aiKeySave) {
    try { aiKeyInput.value = localStorage.getItem('wg_gemini_key_v1') || ''; } catch (_) {}
    if (aiKeyInput.value) aiKeyStat.textContent = 'Live Gemini AI key saved locally in your browser.';
    aiKeySave.addEventListener('click', () => {
      const val = aiKeyInput.value.trim();
      try {
        if (val) localStorage.setItem('wg_gemini_key_v1', val);
        else localStorage.removeItem('wg_gemini_key_v1');
      } catch (_) {}
      aiKeyStat.textContent = val
        ? '✓ Live Gemini AI enabled (stored only in your browser)!'
        : 'Cleared key — using built-in offline emotional companion AI.';
      if (onChange) onChange(settings);
    });
  }

  syncUI();
  return {
    open,
    close,
    isOpen: () => !modal.classList.contains('hidden'),
    sync: syncUI
  };
}
