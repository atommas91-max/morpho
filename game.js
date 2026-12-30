/* Morpho — build words from prefix / root / suffix tiles. Chips × Mult, jokers, bosses, shop.
   Every step of a chain must be a real word: help › helpful › unhelpful. Each new word on the way scores.
   Levels pin one tile: a Word Family root (add affixes) or a bonus Affix (any root, +Mult when used). */
{
'use strict';
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
// calls fn with progress 0 to 1 once per screen frame for ms milliseconds; a tap to skip jumps to the end
const tween = (ms, fn) => new Promise(done => {
  const t0 = performance.now();
  const step = now => { const p = skip ? 1 : Math.min(1, Math.max(0, now - t0) / ms); fn(p); if (p < 1) requestAnimationFrame(step); else done(); };
  requestAnimationFrame(step);
});
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const wpick = (a, w) => { let r = Math.random() * w.reduce((s, x) => s + x, 0); for (let i = 0; i < a.length; i++) { r -= w[i]; if (r < 0) return a[i]; } return a[a.length - 1]; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- line icons ---------- */
const ICONS = {
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  ruler: '<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
  hourglass: '<path d="M6 3h12M6 21h12"/><path d="M7 3c0 4 5 6 5 9 0-3 5-5 5-9M7 21c0-4 5-6 5-9 0 3 5 5 5 9"/>',
  repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  study: '<path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  pre: '<rect x="2.5" y="7" width="7" height="10" rx="2" fill="currentColor"/><rect x="12.5" y="7" width="9" height="10" rx="2"/>',
  suf: '<rect x="2.5" y="7" width="9" height="10" rx="2"/><rect x="14.5" y="7" width="7" height="10" rx="2" fill="currentColor"/>',
  two: '<rect x="3" y="7" width="8" height="10" rx="2"/><rect x="13" y="7" width="8" height="10" rx="2"/>',
  four: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  sparkle: '<path d="M11 4l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z"/><path d="M19 2.5v4M17 4.5h4"/>',
  coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v4c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 10v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4M5 14v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>'
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
// power-up badges: the colour says what it gives (blue Points, pink Boost, pink with a lime mark ×Boost, lime money, mint plays and discards)
const BADGE = {
  prefixpal: ['bst', 'i:pre'], suffixsurf: ['pts', 'i:suf'], noun: ['bst', 'N'], verb: ['bst', 'V'], adj: ['bst', 'Adj'], adv: ['bst', 'Adv'],
  negator: ['bst', 'i:ban'], wordsmith: ['bst', 'i:ruler'], fullmonty: ['x', 'i:crown'], bookworm: ['bst', 'i:book'], lastgasp: ['x', 'i:hourglass'],
  echo: ['pts', 'i:repeat'], short: ['bst', 'i:two'], deepdive: ['pts', 'i:four'], economist: ['cash', 'i:coin'], extraplay: ['util', '+1'],
  recycler: ['util', 'i:swap'], linguist: ['bst', 'Aa'], explorer: ['x', 'i:compass'], wizard: ['x', 'i:sparkle'], goldmine: ['cash', 'i:coins'],
  slot: ['up', '6'], play: ['util', '+1'], disc: ['util', 'i:swap'], hint: ['up', 'i:bulb']
};
const face = j => {
  const [k, g] = BADGE[j.id] || ['up', j.e];
  return `<span class="bdg k-${k}">${g.startsWith('i:') ? icon(g.slice(2)) : `<b class="gl${g.length > 2 ? ' sm' : ''}">${esc(g)}</b>`}</span>`;
};

/* ---------- persistence (same keys as before, so wordbooks carry over) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('morpho2_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('morpho2_' + k, JSON.stringify(v)); } catch (e) {} }
};
let wordbook = new Set(store.get('wordbook', []));
let best = store.get('best', { level: 0 });
let soundOn = store.get('sound', true);
let playCount = store.get('playcount', {}), affixCount = store.get('affixcount', {});
let colFilter = 'all';
/* ---------- CRT settings ---------- */
const CRT_DEFAULT = { on: true, level: 2, scan: true, flick: true, curve: true, fringe: false };
let crt = { ...CRT_DEFAULT, ...store.get('crt', {}) };
function applyCrt() {
  const app = document.querySelector('.app');
  app.classList.toggle('crt-on', crt.on);
  app.classList.toggle('crt-scan', crt.scan);
  app.classList.toggle('crt-flick', crt.flick);
  app.classList.toggle('crt-curve', crt.curve);
  app.classList.toggle('crt-fringe', crt.fringe);
  app.style.setProperty('--crt', [0.45, 0.75, 1][crt.level - 1]);
}

/* ---------- tablets and big windows: the phone layout is drawn larger, never re-laid out ---------- */
let fitS = 1;
function fitScreen() {
  const app = document.querySelector('.app'), W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
  fitS = W < 500 ? 1 : Math.max(1, Math.min(2, (H - 16) / 860, (W - 24) / 440));
  if (fitS < 1.03) fitS = 1;
  const big = fitS > 1, st = app.style;
  st.scale = big ? fitS : ''; st.flex = big ? 'none' : '';
  st.width = big ? Math.min(480, (W - 24) / fitS) + 'px' : ''; st.maxWidth = big ? 'none' : '';
  st.height = big ? Math.min(920, (H - 16) / fitS) + 'px' : ''; st.maxHeight = big ? 'none' : '';
  st.setProperty('--vh', big ? H / fitS / 100 + 'px' : '1vh');
}
// everything in the game measures in unscaled pixels, so flights and bursts land right at any size
const rawRect = Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect = function () {
  const r = rawRect.call(this); return fitS === 1 ? r : new DOMRect(r.x / fitS, r.y / fitS, r.width / fitS, r.height / fitS);
};
addEventListener('resize', fitScreen); fitScreen();

/* ---------- swirling background ---------- */
const bg = $('bgCanvas'), bCtx = bg.getContext('2d');
let bgT = 0, bgMode = 'mixed', bgTint = null;
function sizeBg() { const r = bg.parentElement.getBoundingClientRect(); bg.width = r.width || 412; bg.height = r.height || 760; }
addEventListener('resize', sizeBg); sizeBg();
// Animations follow the device's Reduce Motion setting until the player picks On or Off (saved as 'motion': true / false)
const motionMQ = matchMedia('(prefers-reduced-motion: reduce)');
let motion = store.get('motion', null), still = false;
const motionRules = [];
function findMotionRules() {
  if (motionRules.length) return;
  for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) motionRules.push(r); } catch (e) {} } // the fonts sheet cannot be read
}
function applyMotion() {
  const was = still; still = motion === null ? motionMQ.matches : !motion;
  findMotionRules(); motionRules.forEach(r => { const m = still ? 'all' : 'not all'; if (r.media.mediaText !== m) r.media.mediaText = m; });
  if (was && !still) { bgLast = 0; cancelAnimationFrame(bgRaf); drawBg(); }
}
function setMotion(on) { motion = on; store.set('motion', on); applyMotion(); }
// a device with Reduce Motion on hides every effect, so say so once and let the player choose
function askMotion() {
  if (motion !== null || !motionMQ.matches) return;
  modal('Turn on animations?', '<p class="center">Your device has Reduce Motion on, so the game is showing no effects. You can change this later in Settings.</p>',
    [{ label: 'Turn on', cls: 'btn-blue', fn: () => { setMotion(true); closeModal(); } }, { label: 'Keep off', cls: 'btn-ghost', fn: () => { setMotion(false); closeModal(); } }], true);
}
let bgRaf = 0;
// movement follows the clock, not the frame count
let bgLast = 0;
function drawBg(now) {
  const dt = now && bgLast ? Math.min(3, (now - bgLast) / 16.67) : 1; bgLast = now || 0;
  bgT += 0.008 * dt;
  const w = bg.width, h = bg.height;
  bCtx.fillStyle = '#0F0B2E'; bCtx.fillRect(0, 0, w, h);
  // flat discs, one shade lighter than the base
  const m = Math.max(w, h);
  [[0.15, 0.2, 0.34], [0.9, 0.55, 0.42], [0.3, 0.95, 0.3]].forEach(([x, y, r], i) => {
    bCtx.beginPath(); bCtx.fillStyle = 'rgba(255,255,255,.025)';
    bCtx.arc(x * w + Math.sin(bgT * 0.4 + i * 2) * 30, y * h + Math.cos(bgT * 0.3 + i) * 30, r * m, 0, Math.PI * 2); bCtx.fill();
  });
  if (bgTint) { bCtx.fillStyle = bgTint; bCtx.fillRect(0, 0, w, h); }
  if (!still) bgRaf = requestAnimationFrame(drawBg);
}
applyMotion(); if (!bgRaf) drawBg();
motionMQ.addEventListener?.('change', applyMotion);

/* ---------- sound ---------- */
let audioCtx = null;
function tone(f, d = 0.09, type = 'triangle', v = 0.12, delay = 0) {
  if (!soundOn) return;
  try {
    if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime + delay, o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) {}
}
/* ---------- music: music.mp3 on a loop. If that file cannot play, a light loop made in the browser takes over. It gets busier as the score nears the goal:
   bass and a soft kick, then hats and chord stabs (from a third of the goal), then a little arpeggio (from two thirds). ---------- */
const MUS = { on: store.get('music', true), timer: null, next: 0, step: 0, gain: null, noise: null };
const CHORDS = [[130.81, [261.63, 329.63, 392]], [110, [220, 261.63, 329.63]], [87.31, [174.61, 220, 261.63]], [98, [196, 246.94, 293.66]]];
const SIXTEENTH = 60 / 96 / 4;
function musicLevel() {
  if (!round || !$('screen-play').classList.contains('active')) return 1;
  const p = round.score / round.target;
  return p >= 0.66 ? 3 : p >= 0.33 ? 2 : 1;
}
function mNote(f, t, d, type, v) {
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(MUS.gain); o.start(t); o.stop(t + d + 0.02);
}
function mKick(t) {
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g); g.connect(MUS.gain); o.start(t); o.stop(t + 0.2);
}
function mHat(t) {
  if (!MUS.noise) { const b = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.05, audioCtx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; MUS.noise = b; }
  const s = audioCtx.createBufferSource(), f = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
  s.buffer = MUS.noise; f.type = 'highpass'; f.frequency.value = 7000;
  g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  s.connect(f); f.connect(g); g.connect(MUS.gain); s.start(t); s.stop(t + 0.05);
}
function mSchedule() {
  while (MUS.next < audioCtx.currentTime + 0.12) {
    const s = MUS.step % 64, b16 = s % 16, [bass, ch] = CHORDS[Math.floor(s / 16)], lv = musicLevel(), t = MUS.next;
    if (b16 % 4 === 0) mNote(bass, t, 0.5, 'triangle', 0.09);
    if (b16 === 0 || b16 === 8) mKick(t);
    if (lv >= 2) { if (b16 % 4 === 2) mHat(t); if (b16 === 4 || b16 === 12) ch.forEach(f => mNote(f, t, 0.22, 'sine', 0.025)); }
    if (lv >= 3) mNote(ch[[0, 1, 2, 1][b16 % 4]] * 2, t, 0.12, 'triangle', 0.018);
    MUS.next += SIXTEENTH; MUS.step++;
  }
}
const TRACK_VOL = 0.6; // how loud the track is on the title screen (0 to 1); half of that during a run
const trackVol = () => $('screen-title').classList.contains('active') ? TRACK_VOL : TRACK_VOL / 2;
MUS.el = new Audio('music.mp3'); MUS.el.loop = true; MUS.el.preload = 'auto';
MUS.el.addEventListener('error', () => { MUS.broken = true; const was = MUS.playing; MUS.playing = false; if (was) musicStart(); });
function musicStart() {
  if (!MUS.on || !soundOn || document.hidden) return;
  if (MUS.broken) { synthStart(); return; }
  if (MUS.playing) { fadeTrack(trackVol(), 0.8); return; }
  MUS.playing = true; clearTimeout(MUS.off);
  try {
    if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
    if (audioCtx && !MUS.fade) { MUS.fade = audioCtx.createGain(); MUS.fade.gain.value = 0.0001; audioCtx.createMediaElementSource(MUS.el).connect(MUS.fade); MUS.fade.connect(audioCtx.destination); }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    fadeTrack(trackVol(), 0.8);
    // sound made before the first tap stays silent until a tap wakes it
    if (audioCtx && audioCtx.state === 'suspended') addEventListener('pointerup', () => audioCtx.resume(), { once: true });
  } catch (e) {}
  // a browser that wants a tap first refuses here: try again on the next tap
  MUS.el.play().catch(() => { if (MUS.broken) return; MUS.playing = false; addEventListener('pointerup', () => { if (musicFits()) musicStart(); }, { once: true }); });
}
function fadeTrack(v, s) {
  if (!MUS.fade) return;
  const g = MUS.fade.gain, t = audioCtx.currentTime;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s);
}
// fades out and pauses; the next start carries on from the same place in the song
function musicStop() {
  synthStop();
  if (!MUS.playing) return;
  MUS.playing = false; fadeTrack(0.0001, 0.35);
  clearTimeout(MUS.off); MUS.off = setTimeout(() => MUS.el.pause(), document.hidden ? 0 : 400);
}
function synthStart() {
  if (MUS.timer) return;
  try {
    if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    MUS.gain = audioCtx.createGain(); MUS.gain.gain.value = 0.0001; MUS.gain.connect(audioCtx.destination);
    MUS.gain.gain.exponentialRampToValueAtTime(0.7, audioCtx.currentTime + 0.6);
    MUS.next = audioCtx.currentTime + 0.05; MUS.step = 0;
    MUS.timer = setInterval(mSchedule, 30);
  } catch (e) {}
}
function synthStop() {
  if (!MUS.timer) return;
  clearInterval(MUS.timer); MUS.timer = null;
  const g = MUS.gain; MUS.gain = null;
  try { g.gain.cancelScheduledValues(audioCtx.currentTime); g.gain.setValueAtTime(g.gain.value, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3); setTimeout(() => g.disconnect(), 400); } catch (e) {}
}
// music plays on every screen, from the moment the start screen is tapped
const musicFits = () => $('splash').hidden;
// browsers allow no sound before the first tap, so the game opens on "Tap to start" (skipped when music or sound is off)
function openSplash() {
  const s = $('splash'); s.hidden = false; s.classList.remove('out');
  pxStart();
  irisIntro(s.querySelector('.cv-logo .brand-word.logo'));
  s.onclick = () => {
    if (s.dataset.going) return;
    s.dataset.going = '1'; s.onclick = null;
    const from = s.querySelector('.cv-logo .brand-word.logo'), to = document.querySelector('#screen-title .brand-word.logo');
    const done = () => { s.hidden = true; delete s.dataset.going; s.className = 'splash cover'; [s.querySelector('.cv-logo'), s.querySelector('.cv-blob')].forEach(e => { if (e) e.style.transition = e.style.transform = e.style.clipPath = ''; }); s.style.transform = s.style.transition = ''; if (to) to.style.visibility = ''; askMotion(); };
    if (still || !from || !to || !$('screen-title').classList.contains('active')) {
      s.classList.add('out'); setTimeout(done, still ? 0 : 420);
    } else coverExit(s, from, to, done);
    musicStart(); tone(620, 0.09); tone(930, 0.14, 'triangle', 0.1, 0.08);
  };
  s.focus({ preventScroll: true });
}

/* ---------- cover → title transitions ---------- */
// the title screen's parts rise in one after another
function titleEnter(base) {
  const scr = $('screen-title'), els = [scr.querySelector('.title-top'), $('rankCard'), ...scr.querySelectorAll('.title-panel > *'), $('bestInfo')].filter(Boolean);
  els.forEach((e, k) => { e.style.setProperty('--k', k); });
  scr.style.setProperty('--base', (base || 0) + 'ms');
  scr.classList.remove('enter'); void scr.offsetWidth; scr.classList.add('enter');
  clearTimeout(titleEnter.t); titleEnter.t = setTimeout(() => scr.classList.remove('enter'), (base || 0) + 1400);
}
// where the cover logo has to go to sit exactly on the title logo
function logoDelta(from, to) {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  return { dx: b.left + b.width / 2 - a.left - a.width / 2, dy: b.top + b.height / 2 - a.top - a.height / 2, k: b.width / a.width };
}
function coverExit(s, from, to, done) {
  // the logo and its blob move as one: measure on the word, move the whole logo block
  const blob = s.querySelector('.cv-blob'), d = logoDelta(from, to), mover = s.querySelector('.cv-logo');
  // the blob sinks behind the letters: as it moves down, its lower part is cut away at the same pace
  const sink = ms => { if (!blob) return; blob.style.animation = 'none'; blob.style.transition = `transform ${ms}ms cubic-bezier(.55, 0, .7, .4), clip-path ${ms}ms cubic-bezier(.55, 0, .7, .4)`; void blob.offsetWidth; blob.style.transform = 'translateY(.95em)'; blob.style.clipPath = 'inset(0 0 .95em 0)'; };
  to.style.visibility = 'hidden';
  // glide: the swirl dims into the title's background while the logo glides up and the menu rises in
  s.classList.add('fx-glide'); sink(380);
  mover.style.transition = 'transform 720ms cubic-bezier(.65, 0, .35, 1)';
  void mover.offsetWidth;
  mover.style.transform = `translate(${d.dx}px, ${d.dy}px) scale(${d.k})`;
  titleEnter(380);
  setTimeout(() => { done(); bounce(to, 'land'); }, 740);
}

/* ---------- cover: game logo with a peeking blob, over a slowly turning flat swirl ---------- */
const PX = { raf: 0, last: 0 };
// cover: a flat swirl in the game's own colors (read from the CSS tokens, so it follows the theme), turning slowly with a wave
const hexRGB = h => { h = (h || '').trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h || '0', 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
function pxStart() {
  if (PX.raf || PX.failed) return;
  const c = $('introGL');
  if (!PX.gl) {
    const gl = c.getContext('webgl', { antialias: false });
    if (!gl) { PX.failed = true; return; }
    const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform float t;uniform vec2 res;uniform vec3 c0,c1,c2,c3;varying vec2 v;
void main(){
  vec2 p=vec2(v.x,1.-v.y)*res;float s=min(res.x,res.y);
  vec2 q=(p-vec2(.5*res.x,.39*res.y))/s;
  q+=vec2(sin(q.y*6.+t*.8),sin(q.x*7.+t*.6))*.03;
  float r=length(q),a=atan(q.y,q.x);
  float k=sin(a*3.+r*12.-t*.35+sin(r*4.-t*.3)*1.2)*.5+.5;
  k=k*.8+(sin(a*5.-r*17.+t*.25)*.5+.5)*.2;
  k*=.42+.6*exp(-r*1.5);
  float e=.025;
  vec3 col=mix(c0,c1,smoothstep(.3-e,.3+e,k));
  col=mix(col,c2,smoothstep(.5-e,.5+e,k));
  col=mix(col,c3,smoothstep(.7-e,.7+e,k));
  gl_FragColor=vec4(col,1.);
}`;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { PX.failed = true; return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    PX.gl = gl; PX.u = { t: gl.getUniformLocation(pr, 't'), res: gl.getUniformLocation(pr, 'res'), c: [0, 1, 2, 3].map(i => gl.getUniformLocation(pr, 'c' + i)) };
    c.classList.add('on');
  }
  // colors: background, surface, surface-2, and surface-2 lifted toward the muted violet
  const cs = getComputedStyle(document.querySelector('.app')), g = k => hexRGB(cs.getPropertyValue(k));
  const c0 = g('--bg'), c1 = g('--surface'), c2 = g('--surface-2'), m = g('--muted'), c3 = c2.map((x, i) => x + (m[i] - x) * .16);
  [c0, c1, c2, c3].forEach((col, i) => PX.gl.uniform3fv(PX.u.c[i], col));
  pxDraw(still ? 2 : performance.now() / 1000);
  if (still) return;
  const loop = now => {
    if ($('splash').hidden) { PX.raf = 0; return; }
    pxDraw(now / 1000);
    PX.raf = requestAnimationFrame(loop);
  };
  PX.raf = requestAnimationFrame(loop);
}
function pxDraw(t) {
  const gl = PX.gl, c = gl.canvas, dpr = Math.min(2, (window.devicePixelRatio || 1) * fitS);
  const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  gl.viewport(0, 0, w, h); gl.uniform2f(PX.u.res, w, h); gl.uniform1f(PX.u.t, t);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) musicStop(); else if (musicFits()) musicStart(); });
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ---------- flat chunky badges (solid shapes, dark lower edge) ---------- */
const BADGES = {
  star: '<path d="M12 2l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 16l-5.6 3.2 1.2-6.3L3 8.6l6.3-.8z" fill="#CFEC13"/>',
  starOff: '<path d="M12 2l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 16l-5.6 3.2 1.2-6.3L3 8.6l6.3-.8z" fill="#3B3290"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#FFD84D"/><rect x="5" y="16" width="14" height="3" fill="#E0AE48"/><circle cx="12" cy="11" r="1.6" fill="#EF665B"/><circle cx="7.5" cy="14" r="1.1" fill="#369BEB"/><circle cx="16.5" cy="14" r="1.1" fill="#54B88A"/>',
  medal: '<path d="M7 2h4l1 6H8zM13 2h4l-3 6h-4z" fill="#EF665B"/><circle cx="12" cy="14" r="6.4" fill="#FFD84D"/><circle cx="12" cy="14" r="4" fill="#E0AE48"/><path d="M12 11l1 2.1 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" fill="#FFF3B0"/>',
  gem: '<path d="M5 8l3-4h8l3 4-7 12z" fill="#5BB4FF"/><path d="M5 8h14l-7 12z" fill="#369BEB"/><path d="M8 4l-1.2 4h3.4zM16 4l1.2 4h-3.4z" fill="#BFE3FF"/>'
};
const badge = (n, cls = '') => `<svg class="badge-svg ${cls}" viewBox="0 0 24 24" aria-hidden="true">${BADGES[n]}</svg>`;
const GEMCOL = { amber: ['#B78B3E', '#E6B95E', '#FFD84D'], crystal: ['#2378BC', '#5BB4FF', '#BFE3FF'], opal: ['#8B76C2', '#C9B6F5', '#F1E6FF'] };
const gemSvg = k => { const c = GEMCOL[k]; return `<svg class="badge-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8l3-4h8l3 4-7 12z" fill="${c[1]}"/><path d="M5 8h14l-7 12z" fill="${c[0]}" opacity=".35"/><path d="M8 4l-1.2 4h3.4zM16 4l1.2 4h-3.4z" fill="${c[2]}"/></svg>`; };
// a big sticker that slaps onto the screen, then peels away
function slap(name, text) {
  const app = document.querySelector('.app'), s = document.createElement('div');
  s.className = 'slap'; s.innerHTML = badge(name) + (text ? `<b>${esc(text)}</b>` : '');
  app.appendChild(s); setTimeout(() => s.remove(), 1700);
}
// a sweeping banner for big moments
function banner(text, cls = '') {
  const b = $('banner'); b.className = 'banner ' + cls; b.innerHTML = `<span>${esc(text)}</span>`;
  void b.offsetWidth; b.classList.add('go'); setTimeout(() => b.classList.remove('go'), 2300);
}
function flash() { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

/* ---------- Morph, the tile buddy: happy (idle), cheer (big win), sad (lost) ---------- */
function mascot(mood = 'happy') {
  const ink = '#120D33';
  const mouth = mood === 'cheer' ? `<path d="M37 57 Q50 78 63 57 Z" fill="${ink}"/><path d="M44 66 Q50 72 56 66 Z" fill="#EF665B"/>`
    : mood === 'sad' ? `<path d="M40 67 Q50 59 60 67" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<path d="M40 59 Q50 69 60 59" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const px = mood === 'sad' ? -1 : 2, py = mood === 'sad' ? 3 : 1;
  const eyes = mood === 'cheer' ? `<path d="M31 46 Q38 38 45 46M55 46 Q62 38 69 46" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<circle cx="38" cy="44" r="9" fill="#fff"/><circle cx="62" cy="44" r="9" fill="#fff"/><circle cx="${38 + px}" cy="${44 + py}" r="4.5" fill="${ink}"/><circle cx="${62 + px}" cy="${44 + py}" r="4.5" fill="${ink}"/>`;
  return `<svg class="mascot ${mood}" viewBox="0 0 100 100" aria-hidden="true"><g class="mb">${style.mascot === 'rainbow' ? '<defs><linearGradient id="mascotRainbow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#13EC9C"/><stop offset=".35" stop-color="#CFEC13"/><stop offset=".65" stop-color="#EC1363"/><stop offset="1" stop-color="#9A88FF"/></linearGradient></defs>' : ''}<rect x="18" y="18" width="64" height="66" rx="18" fill="${MASCOTS[style.mascot] || MASCOTS.mint}"/><g class="me">${eyes}</g><circle cx="29" cy="57" r="4" fill="#EF665B" opacity=".45"/><circle cx="71" cy="57" r="4" fill="#EF665B" opacity=".45"/>${mouth}</g></svg>`;
}
// boss villains: one cartoon face per boss, glaring by default, knocked out ('beaten') once the boss falls
function villain(id, mood = 'mad') {
  const ink = '#120D33', ko = mood === 'beaten';
  const eyes = (x1, x2, y, r, brow = ink) => ko
    ? [x1, x2].map(x => `<path d="M${x - r * .7} ${y - r * .7}l${r * 1.4} ${r * 1.4}M${x + r * .7} ${y - r * .7}l${-r * 1.4} ${r * 1.4}" stroke="${brow === ink ? ink : '#fff'}" stroke-width="3" stroke-linecap="round"/>`).join('')
    : `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x1 + r * .25}" cy="${y + r * .25}" r="${r * .45}" fill="${ink}"/><circle cx="${x2 - r * .25}" cy="${y + r * .25}" r="${r * .45}" fill="${ink}"/>`
      + `<path d="M${x1 - r - 1} ${y - r - 4}L${x1 + r} ${y - r + 1}M${x2 + r + 1} ${y - r - 4}L${x2 - r} ${y - r + 1}" stroke="${brow}" stroke-width="3.5" stroke-linecap="round"/>`;
  const wobble = y => `<path d="M24 ${y}q2-3 4 0t4 0 4 0 4 0" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const tile = c => `<rect x="8" y="9" width="48" height="48" rx="14" fill="${c}"/><rect x="14" y="14" width="13" height="4" rx="2" fill="#fff" opacity=".38"/>`;
  const body = {
    // a suffix tile with its mouth taped shut
    silents: tile('#EC1363') + eyes(23, 41, 28, 7) + '<g fill="#F4F2FF" stroke="#C9C3E8" stroke-width="1"><rect x="18" y="40" width="28" height="7" rx="1.5" transform="rotate(12 32 43.5)"/><rect x="18" y="40" width="28" height="7" rx="1.5" transform="rotate(-12 32 43.5)"/></g>',
    // a prefix tile with its mouth zipped
    silentp: tile('#13EC9C') + eyes(23, 41, 28, 7) + `<path d="M18 44h26" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/><path d="M21 41v6M25 41v6M29 41v6M33 41v6M37 41v6M41 41v6" stroke="${ink}" stroke-width="1.6"/><rect x="44" y="40" width="6" height="10" rx="2" fill="#CFEC13" stroke="${ink}" stroke-width="1.6"/>`,
    // a grumpy bomb with a very short fuse
    fuse: `<path d="M33 13c1-5 5-8 10-8" stroke="#C9A36B" stroke-width="3" fill="none" stroke-linecap="round"/>${ko ? '' : '<path class="vspark" d="M44 1l1.6 3.4 3.6-.8-2 3 2.8 2.4-3.6.4.2 3.6-2.6-2.4-2.6 2.4.2-3.6-3.6-.4 2.8-2.4-2-3 3.6.8z" fill="#FFE14D"/>'}<rect x="26" y="12" width="12" height="7" rx="2" fill="#5A5296"/><circle cx="32" cy="38" r="21" fill="#2A2350"/><ellipse cx="21" cy="28" rx="5" ry="2.6" fill="#fff" opacity=".22" transform="rotate(-40 21 28)"/>`
      + eyes(25, 39, 35, 6, '#FF8A1F') + (ko ? `<path d="M24 48q2-3 4 0t4 0 4 0 4 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : `<rect x="24" y="45" width="16" height="7" rx="2" fill="#fff" stroke="${ink}" stroke-width="1.8"/><path d="M29.3 45v7M34.7 45v7" stroke="${ink}" stroke-width="1.4"/>`),
    // a pencil whose eraser has been bitten off: no do-overs
    nodo: `<path d="M19 12V8q3-5 6-1 3-4 6 0 3-4 7 0 3-4 7 1v4z" fill="#FF9DB5"/><rect x="17" y="10" width="30" height="7" rx="2" fill="#B8BCD8"/><rect x="18" y="16" width="28" height="31" fill="#FFC93D"/><path d="M27.3 17v30M36.7 17v30" stroke="#E5A800" stroke-width="2"/><path d="M18 47L32 62 46 47z" fill="#F3D9A8"/><path d="M28 57.7L32 62l4-4.3z" fill="${ink}"/>`
      + eyes(26, 38, 27, 5.5) + (ko ? wobble(40) : `<path d="M26 41q6-5 12 0" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`),
    // a target with one arrow stuck in it
    oneshot: `<circle cx="32" cy="34" r="24" fill="#EC1363"/><circle cx="32" cy="34" r="18" fill="#F4F2FF"/><circle cx="32" cy="34" r="12.5" fill="#EC1363" opacity=".35"/>` + eyes(24, 40, 31, 6) + (ko ? wobble(44) : `<ellipse cx="32" cy="45" rx="4" ry="3" fill="${ink}"/>`) + `<path d="M46 18L58 6M58 6v7M58 6h-7" stroke="#CFEC13" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
    // a masked word thief
    mute: tile('#6A5CFF') + `<rect x="8" y="20" width="48" height="16" fill="${ink}"/>` + eyes(23, 41, 28, 6, '#fff') + (ko ? wobble(45) : `<path d="M24 46q8 5 16-2" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`),
    // a greedy coin in a top hat
    toll: `<circle cx="32" cy="38" r="21" fill="#E09A00"/><circle cx="32" cy="36" r="21" fill="#FFC93D"/><rect x="14" y="13" width="36" height="5" rx="2.5" fill="${ink}"/><rect x="21" y="1" width="22" height="14" rx="2" fill="${ink}"/><rect x="21" y="9" width="22" height="3.5" fill="#EC1363"/>` + eyes(24, 40, 32, 6) + (ko ? wobble(47) : `<path d="M23 44h18q-2 8-9 8t-9-8z" fill="${ink}"/><rect x="29" y="44" width="5" height="4" fill="#fff"/>`),
    // a cracked vinyl record
    again: `<circle cx="32" cy="34" r="25" fill="#2A2350"/><circle cx="32" cy="34" r="20.5" fill="none" stroke="#5A5296" stroke-width="1.4"/><circle cx="32" cy="34" r="16.5" fill="none" stroke="#5A5296" stroke-width="1.4"/><circle cx="32" cy="46" r="6" fill="#EC1363"/><circle cx="32" cy="46" r="1.6" fill="#fff"/><path d="M40 9l-4 7 6 3-4 6" stroke="#F4F2FF" stroke-width="2.4" fill="none" stroke-linejoin="round"/>` + eyes(23, 41, 31, 6.5, '#FF8A1F'),
    // a tall tower tile that looks down on short words
    short: `<rect x="17" y="1" width="30" height="58" rx="10" fill="#FF8A1F"/><path d="M17 41h30M17 50h30" stroke="${ink}" stroke-width="2" opacity=".35"/><rect x="21" y="5" width="9" height="3.5" rx="1.7" fill="#fff" opacity=".45"/>` + eyes(25, 39, 20, 6) + (ko ? wobble(33) : `<path d="M27 34q5-5 10 0" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`),
    // a pulled plug
    cut: `<path d="M32 52v9" stroke="#5A5296" stroke-width="5" stroke-linecap="round"/><rect x="20" y="2" width="6" height="14" rx="2" fill="#B8BCD8"/><rect x="38" y="2" width="6" height="14" rx="2" fill="#B8BCD8"/><path d="M11 15h42v16q0 22-21 22T11 31z" fill="#13B8EC"/><rect x="16" y="19" width="12" height="3.6" rx="1.8" fill="#fff" opacity=".4"/>` + eyes(24, 40, 31, 6.5) + (ko ? wobble(44) : `<path d="M26 45h12" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`),
    // a balloon that keeps growing
    inflate: `<path d="M32 54q-5 4 0 9" stroke="#C9C3E8" stroke-width="2" fill="none"/><path d="M27 56l5-6 5 6z" fill="#B80E4C"/><ellipse cx="32" cy="28" rx="24" ry="25" fill="#FF5C96"/><ellipse cx="20" cy="15" rx="5" ry="3" fill="#fff" opacity=".5" transform="rotate(-40 20 15)"/>` + eyes(23, 41, 27, 7) + (ko ? wobble(41) : `<circle cx="32" cy="42" r="3.4" fill="${ink}"/>`),
    // a ticket that has already been punched
    once: `<path d="M8 14h48v13a6 6 0 0 0 0 12v13H8V39a6 6 0 0 0 0-12z" fill="#CFEC13"/><path d="M14 19h36M14 47h36" stroke="${ink}" stroke-width="1.6" stroke-dasharray="3 3" opacity=".5"/><circle cx="50" cy="20" r="0" fill="${ink}"/>` + eyes(24, 40, 31, 6.5) + (ko ? wobble(43) : `<path d="M26 43q6-4 12 0" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`)
  }[id] || tile('#9A88FF') + eyes(23, 41, 28, 7) + wobble(44);
  return `<svg class="villain${ko ? ' beaten' : ''}" viewBox="0 0 64 64" aria-hidden="true"><g class="vb">${body}</g></svg>`;
}
// the shopkeeper: the root mascot in an apron
const APRON = '<path d="M32 69q18 4 36 0l-2 15H34z" fill="#F4F2FF"/><path d="M37 69l-2-6M63 69l2-6" stroke="#F4F2FF" stroke-width="2.5" stroke-linecap="round"/><rect x="44" y="73" width="12" height="7" rx="2" fill="none" stroke="#B9B2E6" stroke-width="1.6"/>';
const shopkeeper = mood => mascot(mood).replace(/<\/g><\/svg>$/, APRON + '</g></svg>');
// a small book with googly eyes on its cover: the Collection
const BOOK = '<span class="cbook" aria-hidden="true"><span class="cb-back"></span><span class="cb-pages"></span><span class="cb-cover"><i></i><i></i></span></span>';
// little stars bursting out of an element
function sparkle(host, n = 6) {
  if (still || !host) return;
  const app = document.querySelector('.app'), o = app.getBoundingClientRect(), r = host.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'), a = (i / n) * Math.PI * 2 + Math.random() * 0.6, d = 18 + Math.random() * 22;
    s.className = 'spark';
    s.style.left = (r.left - o.left + r.width / 2) + 'px'; s.style.top = (r.top - o.top + r.height / 2) + 'px';
    s.style.setProperty('--dx', (Math.cos(a) * (r.width / 2 + d)).toFixed(0) + 'px');
    s.style.setProperty('--dy', (Math.sin(a) * (r.height / 2 + d)).toFixed(0) + 'px');
    s.style.background = pick(['#CFEC13', '#FFFFFF', '#13EC9C']);
    app.appendChild(s); setTimeout(() => s.remove(), 650);
  }
}
// the praise sheet that slides up after a play, sized to how big the chain was
const PRAISE = [[0.5, 'Amazing!'], [0.3, 'Awesome!'], [0.15, 'Great!'], [0, 'Nice!']];
function showSheet(total) {
  const s = $('sheet'), k = total / round.target;
  s.classList.toggle('meh', !total);
  $('sheetM').innerHTML = mascot(!total ? 'sad' : k >= 0.3 ? 'cheer' : 'happy');
  $('sheetTitle').textContent = total ? PRAISE.find(p => k >= p[0])[1] : 'Already played';
  $('sheetSub').textContent = total ? `+${total.toLocaleString()}` : '';
  s.classList.add('show');
  if (total) setTimeout(() => sparkle($('sheetM'), k >= 0.3 ? 12 : 7), 250);
}
function hideSheet() { $('sheet').classList.remove('show'); }

/* ---------- confetti ---------- */
const cCan = $('confettiCanvas'), cCtx = cCan.getContext('2d');
let parts = [], cRaf = null;
function confetti(n = 65) {
  if (still) return;
  const r = cCan.parentElement.getBoundingClientRect();
  cCan.width = r.width || 412; cCan.height = r.height || 760;
  const cols = ['#3013EC', '#EC1363', '#CFEC13', '#13EC9C', '#F4F2FF'];
  for (let i = 0; i < n; i++) parts.push({ x: cCan.width * (0.2 + Math.random() * 0.6), y: cCan.height * 0.28, vx: (Math.random() - 0.5) * 10, vy: -Math.random() * 11 - 3, s: 6 + Math.random() * 6, c: cols[i % cols.length], l: 1 });
  if (!cRaf) stepC();
}
function stepC() {
  cCtx.clearRect(0, 0, cCan.width, cCan.height);
  parts = parts.filter(p => p.l > 0.02);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.34; p.l -= 0.015; cCtx.globalAlpha = Math.max(0, p.l); cCtx.fillStyle = p.c; cCtx.fillRect(p.x, p.y, p.s, p.s * 0.7); }
  cCtx.globalAlpha = 1;
  if (parts.length) cRaf = requestAnimationFrame(stepC); else { cRaf = null; cCtx.clearRect(0, 0, cCan.width, cCan.height); }
}

/* ---------- dictionary ---------- */
const POS_NAME = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' };
const POS_PLURAL = { n: 'nouns', v: 'verbs', adj: 'adjectives', adv: 'adverbs' };
const POS_SHORT = { n: 'noun', v: 'verb', adj: 'adj', adv: 'adv' };
const WORDS = [], BY_WORD = new Map();
// Later rounds add their own parts (data.js); RND is the round each part belongs to. SHOW is how a part is written when two
// parts share a spelling: the suffix -en is stored as en2 because en- is a prefix
const RND = {}, SHOW = { en2: 'en', ate2: 'ate', post2: 'post' };
const showP = t => SHOW[t] || t;
ROUND_MORPHS.forEach((m, k) => { if (m) for (const t in m) { MORPHS[t] = m[t]; RND[t] = k; } });
// TOEIC mode is a round of its own (index 8) with its own button; its words carry a topic and a Thai meaning
const TQ = 8, ROOT_TH = {};
for (const t in TOEIC_MORPHS) if (!MORPHS[t]) { MORPHS[t] = TOEIC_MORPHS[t]; RND[t] = TQ; }
TOEIC_WORDS.trim().split('\n').forEach(l => {
  if (l[0] !== '@') return;
  const [r, pos, th] = l.slice(1).split('|'); ROOT_TH[r] = th;
  if (!MORPHS[r]) { MORPHS[r] = ['R', '', { n: 'noun', v: 'verb', adj: 'adj' }[pos]]; RND[r] = TQ; }
});
// one-syllable roots that double their last letter before a vowel: sad → sadden, stop → stoppable
const DOUBLE = new Set(['sad', 'stop', 'run', 'swim', 'win', 'begin', 'shop', 'plan', 'fit', 'big', 'hot', 'wet', 'cancel']);
// Spelling when a suffix is added: complete+ion → completion · happy+ness → happiness · reasonable+ly → reasonably · manage+able → manageable
// face+al → facial · sustainable+ity → sustainability · classify+ation → classification · economy+ic → economic · piano+ist → pianist
// prev is the part just before the suffix, so a root's own rules (shy, face, sad) apply even after a prefix
function joinParts(a, b, prev = '') {
  if (MORPHS[b][0] !== 'S') return a + b;
  b = showP(b);
  const root = MORPHS[prev] && MORPHS[prev][0] === 'R' ? prev : '';
  if (a === 'judge' && b === 'ment') return 'judgment';
  // roots that change inside: apply → applicant · compete → competitor · consume → consumption · satisfy → satisfaction
  if (/apply$/.test(a) && /^a/.test(b)) return a.slice(0, -1) + 'ic' + b;
  if (/compete$/.test(a) && /^(or|ion|ive)$/.test(b)) return a.slice(0, -1) + 'it' + b;
  if (/consume$/.test(a) && b === 'ion') return a.slice(0, -1) + 'ption';
  if (/satisfy$/.test(a) && /^(ion|ory)$/.test(b)) return a.slice(0, -1) + 'act' + b;
  if (/negotiate$/.test(a) && b === 'able') return a.slice(0, -3) + b;
  if (b === 'cy') return a.replace(/te?$/, '') + b;
  if (root === 'true' && b === 'th') return a.slice(0, -1) + b;
  if (/^[^aeiou]+y$/.test(root)) return a + b;
  if (/ce$/.test(root) && b === 'al') return a.slice(0, -1) + 'ial';
  if (DOUBLE.has(root) && /^[aeiou]/.test(b)) return a + a.slice(-1) + b;
  if (root === 'wise' && b === 'dom') return a.slice(0, -1) + b;
  if (/o$/.test(root) && b === 'ist') return a.slice(0, -1) + b;
  if (/ble$/.test(a) && b === 'ity') return a.slice(0, -2) + 'ility';
  if (/ify$/.test(a) && b === 'ation') return a.slice(0, -1) + 'ication';
  if (/[^aeiou]y$/.test(a) && /^i(c|st|sm|ze|fy|an)/.test(b)) return a.slice(0, -1) + b;
  if (/[^aeiou]le$/.test(a) && b === 'ly') return a.slice(0, -2) + 'ly';
  if (/[^aeiou]y$/.test(a) && !/^i/.test(b)) return a.slice(0, -1) + 'i' + b;
  if (/e$/.test(a) && /^[aeiouy]/.test(b)) {
    if (/[cg]e$/.test(a) && /^[ao]/.test(b)) return a + b;
    if (/ee$/.test(a) && !/^e/.test(b)) return a + b;
    return a.slice(0, -1) + b;
  }
  return a + b;
}
const spellSteps = p => { const out = [showP(p[0])]; for (let i = 1; i < p.length; i++) out.push(joinParts(out[i - 1], p[i], p[i - 1])); return out; };
function spellNote(e) {
  const s = spellSteps(e.parts);
  for (let i = e.parts.length - 1; i >= 1; i--) { const pi = showP(e.parts[i]); if (s[i] !== s[i - 1] + pi) return `${esc(s[i - 1])} + ${esc(pi)} → <b>${esc(s[i])}</b>`; }
  return '';
}
[WORDS_RAW, ...ROUND_WORDS.filter(Boolean)].forEach(raw => { for (const line of raw.trim().split('\n')) {
  const [p, pos, def] = line.split('|');
  const ps = p.split('-'), word = spellSteps(ps)[ps.length - 1];
  if (raw !== WORDS_RAW && BY_WORD.has(word)) continue;
  const e = { word, parts: ps, pos, def, round: Math.max(...ps.map(t => RND[t] || 0)) };
  WORDS.push(e); BY_WORD.set(word, e);
} });
// words that join an earlier round but use a part from a later one say their round themselves
EXTRA_WORDS.trim().split('\n').forEach(line => {
  const [rd, p, pos, def] = line.split('|'), ps = p.split('-'), word = spellSteps(ps)[ps.length - 1];
  if (BY_WORD.has(word)) return;
  const e = { word, parts: ps, pos, def, round: rd - 1 };
  WORDS.push(e); BY_WORD.set(word, e);
});
// TOEIC words: a word another round already has keeps its entry there and only gains a topic, a business meaning and Thai
{ let cat = 0;
  TOEIC_WORDS.trim().split('\n').forEach(l => {
    if (l[0] === '#') { cat = +l[1]; return; }
    if (l[0] === '@') return;
    const [p, pos, def, th] = l.split('|'), ps = p.split('-'), word = spellSteps(ps)[ps.length - 1];
    let e = BY_WORD.get(word);
    if (!e) { e = { word, parts: ps, pos, def, round: TQ }; WORDS.push(e); BY_WORD.set(word, e); }
    if (!e.tq) e.tq = { cat, def, th, pos };
  }); }
[...wordbook].forEach(w => { if (!BY_WORD.has(w)) wordbook.delete(w); });
const typeOf = t => MORPHS[t][0];
const TYPE_NAME = { P: 'prefix', R: 'root', S: 'suffix' };
const POOL = { P: [], R: [], S: [] };
for (const k in MORPHS) POOL[typeOf(k)].push(k);
const countWith = t => WORDS.filter(w => w.parts.includes(t)).length;
// how many words each prefix and suffix appears in
const AFF_USE = {};
WORDS.forEach(e => e.parts.forEach(p => { if (MORPHS[p][0] !== 'R') AFF_USE[p] = (AFF_USE[p] || 0) + 1; }));
// Word Family roots: 5+ words, and at least one takes a prefix (a Family hand always has a prefix column)
const FAMILIES = POOL.R.filter(t => countWith(t) >= 5 && WORDS.some(w => w.parts.includes(t) && w.parts.some(p => MORPHS[p][0] === 'P')));
const AFFIXES = [...POOL.P, ...POOL.S].filter(t => countWith(t) >= 8);
const NEG = ['un', 'in', 'im', 'dis', 'mis'];
// every word in each root's family, for Family collection
const FAM = {};
WORDS.forEach(e => e.parts.filter(p => typeOf(p) === 'R').forEach(r => (FAM[r] = FAM[r] || []).push(e.word)));
/* ---------- the words in play: a round deals only its own words; Eternity deals every round unlocked so far ---------- */
let ACT;
function useWords(words) {
  const n = {}, use = {}, fam = {}, pool = { P: [], R: [], S: [] };
  words.forEach(e => e.parts.forEach(p => { n[p] = (n[p] || 0) + 1; if (typeOf(p) === 'R') (fam[p] = fam[p] || []).push(e.word); else use[p] = (use[p] || 0) + 1; }));
  for (const k in MORPHS) if (n[k]) pool[typeOf(k)].push(k);
  const famMin = words.some(e => e.round > 0) ? 4 : 5;
  const families = pool.R.filter(t => n[t] >= famMin && words.some(w => w.parts.includes(t) && w.parts.some(p => typeOf(p) === 'P')));
  // later rounds are smaller, so their affixes can be the bonus affix with fewer words
  const affixes = [...pool.P, ...pool.S].filter(t => n[t] >= (famMin === 4 ? 5 : 8));
  ACT = { words, pool, use, fam, families, affixes };
}
const useRound = k => k === TQ ? useToeic() : useWords(WORDS.filter(e => e.round === k));
// TOEIC: stages 1 to 4 each deal one topic, stage 5 and Eternity mix all four
const tqOn = () => !!run && run.round === TQ && !run.tutorial && !run.daily;
const tqTopic = () => tqOn() && !run.eternity && anteOf(run.level) <= TOEIC_TOPICS.length ? anteOf(run.level) - 1 : -1;
const useToeic = () => { const c = tqTopic(); useWords(WORDS.filter(e => e.tq && (c < 0 || e.tq.cat === c))); };
// a word's meaning: in TOEIC mode the business meaning, with Thai under it
const defOf = e => tqOn() && e.tq ? e.tq.def : e.def;
const thOf = e => !tqOn() ? '' : e.root ? ROOT_TH[e.word] || '' : e.tq ? e.tq.th : '';
const thLine = e => { const t = thOf(e); return t ? `<span class="th" lang="th">${esc(t)}</span>` : ''; };
const useEternity = () => run.round === TQ ? useToeic() : useWords(WORDS.filter(e => e.round <= unlockedRound() || e.round === (run.round || 0)));
useRound(0);
// Collection milestone: every 25 words found adds $1 to the start of every run
const startBonus = () => Math.min(17, Math.floor(wordbook.size / 25));
/* ---------- player rank: XP from every word. Ranks unlock power-ups, tile looks and mascot colours (saved on this device) ---------- */
const RANKS = [
  { n: 'Word Rookie', xp: 0, un: [] },
  { n: 'Word Explorer', xp: 200, un: [['joker', 'linguist'], ['mascot', 'pink']] },
  { n: 'Word Builder', xp: 600, un: [['skin', 'neon']] },
  { n: 'Word Crafter', xp: 1200, un: [['joker', 'explorer'], ['mascot', 'violet']] },
  { n: 'Word Smith', xp: 2000, un: [['joker', 'goldmine']] },
  { n: 'Word Master', xp: 3000, un: [] },
  { n: 'Word Sage', xp: 4500, un: [['joker', 'wizard'], ['mascot', 'lime']] },
  { n: 'Word Wizard', xp: 6500, un: [['mascot', 'gold']] },
  { n: 'Word Legend', xp: 9000, un: [['mascot', 'rainbow']] }
];
const SKINS = { classic: 'Classic', neon: 'Neon', candy: 'Candy', gold: 'Gold' };
const MASCOTS = { mint: '#13EC9C', pink: '#FF7EB0', violet: '#9A88FF', lime: '#CFEC13', gold: '#FFC23D', rainbow: 'url(#mascotRainbow)' };
let xp = store.get('xp', 0), style = store.get('style', { skin: 'candy', mascot: 'mint' });
// once per device: switch to the new defaults (CRT screen on, Candy tiles); both can be changed back in Settings
if (!store.get('dflt23', false)) { store.set('dflt23', true); crt.on = true; store.set('crt', crt); style.skin = 'candy'; store.set('style', style); }
const rankOf = v => { let i = 0; RANKS.forEach((r, k) => { if (v >= r.xp) i = k; }); return i; };
// what is needed to unlock a power-up, tile look or mascot colour; null when it is open
function lockOf(kind, id) {
  if (kind === 'skin' && id === 'gold') return wordbook.size >= 100 ? null : 'Find 100 words';
  const k = RANKS.findIndex(r => r.un.some(([a, b]) => a === kind && b === id));
  return k < 0 || rankOf(xp) >= k ? null : `Reach ${RANKS[k].n}`;
}
const jOpen = j => !lockOf('joker', j.id);
const unName = ([kind, id]) => kind === 'joker' ? `${JBY[id].name} power-up` : kind === 'skin' ? `${SKINS[id]} tiles` : `${id[0].toUpperCase() + id.slice(1)} mascot`;
function addXP(n) {
  const before = rankOf(xp);
  xp += n; store.set('xp', xp);
  if (round) round.xp = (round.xp || 0) + n;
  if (run) run.xp = (run.xp || 0) + n;
  return rankOf(xp) > before;
}
function applyStyle() {
  const app = document.querySelector('.app');
  Object.keys(SKINS).forEach(k => app.classList.toggle('skin-' + k, style.skin === k));
}
// the rank strip on the level-clear card fills from where this level started
function xpStrip(id, from) {
  const el = $(id); if (!el) return;
  const r0 = rankOf(from), r1 = rankOf(xp), pct = v => { const r = rankOf(v), lo = RANKS[r].xp, hi = RANKS[r + 1] ? RANKS[r + 1].xp : lo + 1; return Math.min(100, (v - lo) / (hi - lo) * 100); };
  const gain = xp - from, nx = RANKS[r1 + 1];
  el.hidden = false;
  el.innerHTML = `<div class="xp-top"><b class="xp-name">${RANKS[r0].n}</b><span class="xp-gain">+${gain} XP</span></div><div class="xp-bar"><i style="width:${pct(from)}%"></i></div><div class="xp-next">${nx ? `${(nx.xp - xp).toLocaleString()} XP to ${nx.n}` : 'Top rank reached!'}</div>`;
  const bar = el.querySelector('.xp-bar i');
  setTimeout(() => {
    if (r1 > r0) {
      bar.style.width = '100%';
      setTimeout(() => {
        el.querySelector('.xp-name').textContent = RANKS[r1].n; bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth; bar.style.transition = ''; bar.style.width = pct(xp) + '%';
        bounce(el, 'rankup'); banner('RANK UP!', 'gold'); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, i * 0.08)); buzz(60);
        const un = RANKS.slice(r0 + 1, r1 + 1).flatMap(r => r.un).map(unName);
        if (un.length) setTimeout(() => toast(`${RANKS[r1].n}! Unlocked: ${un.join(', ')}`), 900);
      }, 700);
    } else bar.style.width = pct(xp) + '%';
  }, 2300);
}
function ranksModal() {
  const r = rankOf(xp);
  modal('Your rank', `<p class="center">You have <b>${xp.toLocaleString()} XP</b>. Every word you score earns XP.</p><div class="rank-list">${RANKS.map((x, k) => `<div class="rank-row${k === r ? ' on' : ''}${k > r ? ' locked' : ''}"><div class="rk-n"><b>${k + 1}. ${x.n}</b><span>${x.xp.toLocaleString()} XP</span></div><div class="rk-u">${x.un.length ? x.un.map(unName).join(' · ') : 'Start here'}</div></div>`).join('')}</div><p class="center dim">Gold tiles unlock when your Collection reaches 100 words.</p>`, [{ label: 'Close', cls: 'btn-blue' }], false, true);
}
const famFound = r => (ACT.fam[r] || []).filter(w => run.found.includes(w)).length;
const affixForm = t => typeOf(t) === 'P' ? showP(t) + '-' : typeOf(t) === 'S' ? '-' + showP(t) : t;

// Order of tapping does not matter: words are looked up by their sorted parts. A lone root is a word too.
const SET = new Map();
for (const e of WORDS) SET.set(e.parts.slice().sort().join('|'), e);
const ROOTPOS = { verb: 'v', noun: 'n', adj: 'adj', adv: 'adv' };
const rootEntry = t => ({ word: t, parts: [t], pos: ROOTPOS[MORPHS[t][2].split(' ')[0]] || 'n', def: '', root: true });
function wordFor(texts) {
  if (texts.length === 1) return typeOf(texts[0]) === 'R' ? rootEntry(texts[0]) : null;
  return SET.get(texts.slice().sort().join('|')) || null;
}
// an order in which the parts of `e` can be added so every step is a real word
const SEQMEMO = new Map();
function pathSeq(e, fixedRoot) {
  const key = e.word + '|' + (fixedRoot || '');
  if (SEQMEMO.has(key)) return SEQMEMO.get(key);
  const starts = fixedRoot ? [fixedRoot] : [...new Set(e.parts.filter(p => typeOf(p) === 'R'))];
  let found = null;
  const dfs = (cur, rest) => {
    if (found) return;
    if (!rest.length) { found = cur; return; }
    for (const t of new Set(rest)) {
      const nx = [...cur, t];
      if (SET.has(nx.slice().sort().join('|'))) { const r = rest.slice(); r.splice(r.indexOf(t), 1); dfs(nx, r); }
    }
  };
  for (const s of starts) { const r = e.parts.slice(), k = r.indexOf(s); if (k < 0) continue; r.splice(k, 1); dfs([s], r); if (found) break; }
  SEQMEMO.set(key, found);
  return found;
}

/* ---------- rung types, upgradeable with Study cards ---------- */
const CATS = {
  R:     { n: 'Root',                   c: 4,  m: 1 },
  RS:    { n: 'Root + Suffix',          c: 8,  m: 2 },
  PR:    { n: 'Prefix + Root',          c: 10, m: 2 },
  PRS:   { n: 'Prefix + Root + Suffix', c: 16, m: 3 },
  STACK: { n: 'Triple Word',            c: 16, m: 3 },
  MEGA:  { n: 'Mega Word (4 parts)',    c: 24, m: 4 }
};
function catOf(tiles) {
  const n = tiles.length, has = { P: 0, R: 0, S: 0 };
  tiles.forEach(t => has[typeOf(t.text)]++);
  if (n >= 4) return 'MEGA';
  if (n === 3) return has.P && has.R && has.S ? 'PRS' : 'STACK';
  if (n === 2) return has.P ? 'PR' : 'RS';
  return 'R';
}
// a word type you have been scoring this run (weighted by how often), different from the last one offered
const studyPick = not => { const ks = Object.keys(CATS).filter(k => k !== not), use = (run && run.catUse) || {}; return wpick(ks, ks.map(k => (use[k] || 0) * 3 + 0.5)); };
const catStats = k => { const l = (run && run.lv[k]) || 0; return { c: CATS[k].c + 10 * l, m: CATS[k].m + l, l }; };

/* ---------- jokers & bosses ---------- */
const JOKERS = [
  { id: 'prefixpal', name: 'Prefix Pal', e: 'pre-', cost: 4, desc: '+4 Boost if the word has a prefix', calc: c => c.has.P ? { mult: 4 } : null },
  { id: 'suffixsurf', name: 'Suffix Surfer', e: '-fix', cost: 4, desc: '+30 Points if the word has a suffix', calc: c => c.has.S ? { chips: 30 } : null },
  { id: 'noun', name: 'Noun Ninja', e: 'N', cost: 4, desc: '+5 Boost for every noun', calc: c => c.pos === 'n' ? { mult: 5 } : null },
  { id: 'verb', name: 'Verb Viking', e: 'V', cost: 4, desc: '+5 Boost for every verb', calc: c => c.pos === 'v' ? { mult: 5 } : null },
  { id: 'adj', name: 'Adjective Ace', e: 'Adj', cost: 4, desc: '+5 Boost for every adjective', calc: c => c.pos === 'adj' ? { mult: 5 } : null },
  { id: 'adv', name: 'Adverb Ace', e: 'Adv', cost: 4, desc: '+6 Boost for every adverb', calc: c => c.pos === 'adv' ? { mult: 6 } : null },
  { id: 'negator', name: 'The Negator', e: 'i:ban', cost: 5, desc: '+8 Boost if the word has a “not” prefix (un, in, im, dis, mis)', calc: c => c.tiles.some(t => NEG.includes(t.text)) ? { mult: 8 } : null },
  { id: 'wordsmith', name: 'Wordsmith', e: 'i:ruler', cost: 5, desc: '+2 Boost for every letter beyond 7', calc: c => c.word.length > 7 ? { mult: 2 * (c.word.length - 7) } : null },
  { id: 'fullmonty', name: 'Full Monty', e: 'i:crown', cost: 7, desc: '×1.5 Boost if the word has a prefix and a suffix', calc: c => c.has.P && c.has.S ? { xmult: 1.5 } : null },
  { id: 'bookworm', name: 'Bookworm', e: 'i:book', cost: 6, desc: '+1 Boost for every 4 words in your Collection', calc: c => Math.floor(c.known / 4) > 0 ? { mult: Math.floor(c.known / 4) } : null },
  { id: 'lastgasp', name: 'Last Gasp', e: 'i:hourglass', cost: 6, desc: '×3 Boost on the final play of a level', calc: c => c.last ? { xmult: 3 } : null },
  { id: 'echo', name: 'Echo Chamber', e: 'i:repeat', cost: 5, desc: '+20 Points for each word already played this level', calc: c => c.played ? { chips: 20 * c.played } : null },
  { id: 'short', name: 'Short & Sweet', e: '2', cost: 5, desc: '+10 Boost on 2-part words', calc: c => c.tiles.length === 2 ? { mult: 10 } : null },
  { id: 'deepdive', name: 'Deep Diver', e: '4', cost: 6, desc: '+50 Points and +5 Boost on 4-part words', calc: c => c.tiles.length >= 4 ? { chips: 50, mult: 5 } : null },
  { id: 'economist', name: 'Economist', e: 'i:coin', cost: 5, desc: 'Earn $3 at the end of every level', passive: true },
  { id: 'extraplay', name: 'Extra Hand', e: '+1', cost: 6, desc: '+1 Play each level', passive: true },
  { id: 'recycler', name: 'Recycler', e: 'i:swap', cost: 5, desc: '+1 Discard each level', passive: true },
  { id: 'linguist', name: 'Linguist', e: 'Aa', cost: 6, desc: '+3 Boost for every part in the word', calc: c => ({ mult: 3 * c.tiles.length }) },
  { id: 'explorer', name: 'Explorer', e: 'NEW', cost: 10, desc: '×2 Boost on words that are new to your Collection', calc: c => c.tiles.length > 1 && !wordbook.has(c.word) ? { xmult: 2 } : null },
  { id: 'wizard', name: 'Word Wizard', e: 'i:study', cost: 11, desc: '×2 Boost on 4-part words', calc: c => c.tiles.length >= 4 ? { xmult: 2 } : null },
  { id: 'goldmine', name: 'Gold Mine', e: '$$', cost: 10, desc: 'Earn $3 instead of $1 for every new word you find', passive: true },
  // growing power-ups: each keeps a count (run.jg) that only rises while you own it, and says what it is worth now
  { id: 'nouncol', name: 'Noun Collector', e: 'N+', cost: 5, desc: 'Gains +1 Boost for every 2 nouns you play', grow: n => ({ mult: Math.floor(n / 2) }), calc: c => jgOf('nouncol') >= 2 ? { mult: Math.floor(jgOf('nouncol') / 2) } : null },
  { id: 'prepile', name: 'Prefix Pile', e: 'pre+', cost: 5, desc: 'Gains +3 Points for every prefix you play', grow: n => ({ chips: 3 * n }), calc: c => jgOf('prepile') ? { chips: 3 * jgOf('prepile') } : null },
  { id: 'longhaul', name: 'Long Haul', e: '4+', cost: 7, desc: 'Gains +3 Boost every time you play a 4-part word', grow: n => ({ mult: 3 * n }), calc: c => jgOf('longhaul') ? { mult: 3 * jgOf('longhaul') } : null },
  { id: 'piggy', name: 'Piggy Bank', e: '$3', cost: 6, desc: '+1 Boost for every $3 you are holding', now: () => ({ mult: Math.floor(run.money / 3) }), calc: c => run.money >= 3 ? { mult: Math.floor(run.money / 3) } : null },
  { id: 'copycat', name: 'Copycat', e: 'Copy', cost: 7, desc: 'Copies the power-up to its right', calc: c => { const nx = JBY[run.jokers[run.jokers.indexOf('copycat') + 1]]; return nx && nx.calc && nx.id !== 'copycat' ? nx.calc(c) : null; } },
  { id: 'famtree', name: 'Family Tree', e: 'Fam', cost: 10, desc: '×1 Boost, plus ×0.25 for every word family you complete this run', now: () => ({ xmult: 1 + 0.25 * run.famDone.length }), calc: c => run.famDone.length ? { xmult: 1 + 0.25 * run.famDone.length } : null }
];
const jgOf = id => (run && run.jg && run.jg[id]) || 0;
// what a growing power-up is worth right now, as a short line ('' for the others)
const jNow = j => { const v = j.grow ? j.grow(jgOf(j.id)) : j.now ? j.now() : null; if (!v) return '';
  const t = v.xmult ? `×${fmtMult(v.xmult)} Boost` : v.chips ? `+${v.chips} Points` : `+${v.mult || 0} Boost`; return t; };
// rarity: c common, r rare, l legendary. Rarer power-ups are stronger and show up less often in the shop
const RARITY = { longhaul: 'r', piggy: 'r', copycat: 'r', famtree: 'l', wordsmith: 'r', fullmonty: 'r', bookworm: 'r', lastgasp: 'r', echo: 'r', deepdive: 'r', extraplay: 'r', linguist: 'r', explorer: 'l', wizard: 'l', goldmine: 'l' };
JOKERS.forEach(j => { j.r = RARITY[j.id] || 'c'; });
const RAR_NAME = { c: 'Common', r: 'Rare', l: 'Legendary' };
const rarPill = j => j.r === 'c' ? '' : `<span class="rar ${j.r}">${RAR_NAME[j.r]}</span>`;
// how likely each rarity is in a shop slot, by stage
const rarWeights = a => ({ c: 70, r: a <= 1 ? 24 : 28, l: a <= 1 ? 2 : a <= 3 ? 5 : 9 });
const JBY = Object.fromEntries(JOKERS.map(j => [j.id, j]));
// one is offered in each shop; each can be bought once per run
const UPGRADES = [
  { id: 'slot', name: 'Power-up Slot', e: '6', cost: 12, desc: 'Hold 6 Power-ups instead of 5' },
  { id: 'play', name: 'Extra Play', e: '+1', cost: 15, desc: '+1 Play every level for the rest of this run' },
  { id: 'disc', name: 'Extra Discard', e: 'i:swap', cost: 8, desc: '+1 Discard every level for the rest of this run' },
  { id: 'hint', name: 'Extra Hint', e: '?', cost: 6, desc: '+1 Hint every level for the rest of this run' }
];
const UBY = Object.fromEntries(UPGRADES.map(u => [u.id, u]));
const hasUp = id => !!(run && run.ups && run.ups.includes(id));
const maxJ = () => 5 + (hasUp('slot') ? 1 : 0);
const upPick = () => { const left = UPGRADES.filter(u => !hasUp(u.id)); return left.length ? pick(left).id : null; };
const BOSSES = [
  { id: 'silents', name: 'Silent Suffixes', desc: 'Suffix tiles score 0 Points' },
  { id: 'silentp', name: 'Silent Prefixes', desc: 'Prefix tiles score 0 Points' },
  { id: 'fuse', name: 'Short Fuse', desc: 'Only 3 plays' },
  { id: 'nodo', name: 'No Do-Overs', desc: 'Only 1 discard' },
  // goal: multiplies the level's goal. pos: a random part of speech is drawn when the boss appears. ok: when it can appear
  { id: 'oneshot', name: 'One Shot', desc: 'Only 1 play, but a much lower goal', goal: 0.3 },
  { id: 'mute', pos: true, name: '{P} Thief', desc: '{Ps} score 0' },
  { id: 'toll', pos: true, name: '{P} Tax', desc: 'Every {p} you build costs $2', ok: () => run.money >= 4 },
  { id: 'again', name: 'Broken Record', desc: 'No repeats of words from this run', ok: () => run.wordsThisRun.length >= 5 },
  { id: 'short', name: 'Think Bigger', desc: 'Only words with 3 or more parts score', goal: 0.75 },
  { id: 'cut', name: 'Power Cut', desc: 'Power-ups add nothing, but a lower goal', goal: 0.5, ok: () => run.jokers.some(id => JBY[id].calc) },
  { id: 'inflate', name: 'Runaway Goal', desc: 'The goal grows 10% after every play', goal: 0.85 },
  { id: 'once', name: 'Use It Once', desc: 'Reuse a prefix or suffix and the word scores 0' }
];
// draw a boss: none comes back until the others that can appear have had a turn
function drawBoss() {
  const can = BOSSES.filter(b => !b.ok || b.ok()), seen = run.bossSeen || [];
  let pool = can.filter(b => !seen.includes(b.id));
  if (!pool.length) { pool = can.filter(b => b.id !== seen[seen.length - 1]); run.bossSeen = []; }
  const b = pick(pool), out = { id: b.id, name: b.name, desc: b.desc, goal: b.goal || 1 };
  run.bossSeen = [...(run.bossSeen || []), b.id];
  if (b.pos) {
    out.pos = pick(['n', 'v', 'adj', 'adv'].filter(p => ACT.words.filter(w => w.pos === p).length >= ACT.words.length * 0.08));
    const n = POS_NAME[out.pos], cap = s => s[0].toUpperCase() + s.slice(1), fill = s => s.replace('{Ps}', cap(POS_PLURAL[out.pos])).replace('{P}', cap(n)).replace('{p}', n);
    out.name = fill(b.name); out.desc = fill(b.desc);
  }
  return out;
}
// the boss announced earlier in the stage, unless its condition no longer holds
function takeBoss() {
  let b = run.nextBoss; run.nextBoss = null;
  if (b) { const def = BOSSES.find(x => x.id === b.id); if (def && def.ok && !def.ok()) b = null; }
  return b || drawBoss();
}
const bossIs = id => !!(round.boss && round.boss.id === id);
// why the boss makes this word score 0, or '' if it does not
function bossZero(e) {
  if (bossIs('mute') && e.pos === round.boss.pos) return `${round.boss.desc} here.`;
  if (bossIs('short') && e.parts.length < 3) return 'Needs 3 parts to score.';
  if (bossIs('once')) { const p = e.parts.find(p => typeOf(p) !== 'R' && (round.usedAff || []).includes(p)); if (p) return `${affixForm(p)} is used up, so this scores 0.`; }
  return '';
}
const playedMsg = w => bossIs('again') && (round.old || []).includes(w) ? 'Already played this run. Keep building.' : 'Already played this level, so it scores 0.';

/* ---------- state ---------- */
const MAXTILES = 4, FOCUS_BONUS = 5, PIN_BONUS = 4, ROWS = 4;
// hot streak: a play that beats the last play's score heats the run up one step (+10% each, up to +50%); a smaller play cools it to nothing
const HEAT_STEP = 0.1, HEAT_MAX = 5;
const heatOn = () => !!run && !run.tutorial && !run.daily;
// Easy: goals are 20% lower (8% on Family levels, so one word still rarely ends them), and every level has one more play and hint. Chosen on the round screen, fixed for the whole run
let easyMode = store.get('easy', false);
const EASY_GOAL = 0.8, EASY_FAMILY = 0.92;
let run = null, round = null, shop = null, uid = 1, busy = false, skip = false;
const hasJoker = id => run.jokers.includes(id);
// Stages of 3 levels: Family, Affix, Boss. A round is 5 stages (15 levels); beating it opens Eternity, which goes on until a level is lost.
// goals by stage: [Family, Affix, Boss]. Set from bot play tests (weak, average and strong players) so most levels take 2 to 3 plays
const GOALS = [[350, 1700, 1600], [1300, 3800, 3300], [2300, 5700, 5100], [3300, 7600, 6900], [4400, 9800, 9200], [6000, 13000, 12200], [8000, 17000, 16000], [10500, 22000, 21000]], WIN_ANTE = 5;
const POS_NAME3 = ['Word Family', 'Affix Bonus', 'Boss'];
// where a level sits, said the same way on every screen: a Round (topic) has 5 Stages, a Stage has 3 Levels (Family, Affix, Boss)
const stageLevel = n => `Stage ${anteOf(n)} · Level ${posOf(n) + 1}`;
const roundName = () => run && run.eternity ? 'Eternity' : ROUNDS[(run && run.round) || 0].n;
const anteOf = n => Math.ceil(n / 3), posOf = n => (n - 1) % 3;
const target = n => { const a = anteOf(n); let b = GOALS[Math.min(a, GOALS.length) - 1][posOf(n)]; for (let k = GOALS.length; k < a; k++) b *= 1.45; return Math.round(b * roundGoal() / 10) * 10; };
// each round can scale its goals (set from bot play tests so the rounds feel about as hard as each other)
const roundGoal = () => (run && !run.daily && ROUNDS[run.round || 0].goal) || 1;
// the rounds, by lesson topic. The first five open one after another; rounds marked open can be played by everyone from the start; each with its own colour; a round can be played once its words are in (ready)
const ROUNDS = [
  { n: 'Everyday Life', cefr: 'B1', c: '#13EC9C', tint: 'rgba(19,236,156,.07)', about: 'Daily words like help, care and play', ready: true, goal: 0.8 },
  { n: 'People & Emotions', cefr: 'B1+', c: '#FF5C96', tint: 'rgba(236,19,99,.08)', about: 'Feelings, personality and body language' },
  { n: 'Sports, Leisure & Fashion', cefr: 'B2', c: '#CFEC13', tint: 'rgba(207,236,19,.06)', about: 'Games, hobbies, music and style' },
  { n: 'Money & Advertising', cefr: 'B2+', c: '#FFB547', tint: 'rgba(255,181,71,.07)', about: 'Work, shopping, money and ads' },
  { n: 'Society & Environment', cefr: 'C1', c: '#9A88FF', tint: 'rgba(154,136,255,.09)', about: 'Communities, nature and our planet', goal: 1.15 },
  { n: 'Health & Science', cefr: 'B2', c: '#5CC8FF', tint: 'rgba(92,200,255,.07)', about: 'The body, medicine and the lab', open: true },
  { n: 'Education & Career', cefr: 'B2+', c: '#FF9166', tint: 'rgba(255,145,102,.07)', about: 'Studying, skills and jobs', open: true },
  { n: 'Travel & Places', cefr: 'C1', c: '#4FE3D5', tint: 'rgba(79,227,213,.07)', about: 'Trips, cities, regions and history', open: true },
  { n: 'TOEIC', cefr: 'B1-C1', c: '#CFEC13', tint: 'rgba(207,236,19,.06)', about: 'Business words with exam-style questions', open: true, ready: true, toeic: true }
];
// players from before rounds: their best run counts for round 1, and having reached level 15 opens round 2
if (store.get('roundBest', null) === null && best.level) store.set('roundBest', { 0: best.level });
if (store.get('unlocked', null) === null && best.level >= WIN_ANTE * 3) store.set('unlocked', 1);
// the highest round you can play; beating a round opens the next
ROUNDS.forEach((R, k) => { if (k && ROUND_WORDS[k]) R.ready = true; });
const LAST_STEP = ROUNDS.filter(R => !R.open).length - 1;
const unlockedRound = () => Math.min(store.get('unlocked', 0), LAST_STEP);
const roundOpen = k => ROUNDS[k].open || k <= unlockedRound();
const roundBeaten = k => !!store.get('wins', {})[k] || (store.get('roundBest', {})[k] || 0) >= WIN_ANTE * 3;
// furthest level reached in each round
function noteRoundBest() {
  const rb = store.get('roundBest', {}), k = run.round || 0;
  if (run.level > (rb[k] || 0)) { rb[k] = run.level; store.set('roundBest', rb); }
}
// Eternity keeps the furthest level reached, then the higher total score
const etKey = () => run && run.round === TQ ? 'eternitytq' : 'eternity';
function saveEternity() {
  const eb = store.get(etKey(), { level: 0, score: 0 }), better = run.level > eb.level || (run.level === eb.level && run.total > eb.score);
  if (better) store.set(etKey(), { level: run.level, score: run.total });
  return better;
}
// Harder vocabulary: longer roots are rarer, more academic words. Later antes lean on them.
const tierOf = r => r.length <= 4 ? 1 : r.length <= 6 ? 2 : 3;
const tierWeights = a => a <= 2 ? { 1: 3, 2: 1, 3: 0 } : a <= 5 ? { 1: 1, 2: 2, 3: 1 } : { 1: 1, 2: 2, 3: 3 };
// Gem tiles
const GEMS = {
  amber: { name: 'Amber', cost: 3, tag: '+$2', desc: '+$2 when this tile is played' },
  opal: { name: 'Opal', cost: 5, tag: 'Opal', desc: 'Becomes any prefix or suffix you choose' },
  crystal: { name: 'Crystal', cost: 6, tag: 'Crystal ×2', desc: '×2 Boost. Comes back to your hand after a play, with a 1 in 4 chance to shatter' }
};
const STREAK_STEP = 2, GEM_SPAWN = 0.05, MAX_ENCHANTS = 3;
const tt = t => t.gem === 'opal' ? t.as : t.text;
const fam = () => round.kind === 'root';
const maxSel = () => MAXTILES - (fam() ? 1 : 0);

/* ---------- hand: columns by type (Roots | Prefixes | Suffixes; Family levels have no root column) ---------- */
const mkTile = text => ({ id: uid++, text });
/* ---------- daily challenge: one Word Family level per day. The date picks the root, the twist and the starting hand,
   so every student starts from the same hand. Score as much as you can in 4 plays; stars give XP; finishing keeps the streak. ---------- */
const DAILY_TWISTS = [
  { id: 'suf', name: 'Suffix Day', desc: 'every suffix tile gives +10 Points' },
  { id: 'pre', name: 'Prefix Day', desc: 'every prefix tile gives +10 Points' },
  { id: 'long', name: 'Long Word Day', desc: 'words with 3 or more parts get +5 Boost' },
  { id: 'n', name: 'Noun Day', desc: 'nouns get +10 Boost', pos: 'n' },
  { id: 'adj', name: 'Adjective Day', desc: 'adjectives get +10 Boost', pos: 'adj' },
  { id: 'adv', name: 'Adverb Day', desc: 'adverbs get +10 Boost', pos: 'adv' }
];
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayBefore = k => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() - 1); return dayKey(d); };
// a small seeded random generator, so a date always gives the same numbers
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hashStr = str => [...str].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
function withSeed(seed, fn) { const real = Math.random; Math.random = seeded(seed); try { fn(); } finally { Math.random = real; } }
const dailyData = () => store.get('daily', { last: null, streak: 0, best: {} });
// the streak still counts if the last finished daily was today or yesterday
const dailyStreak = () => { const d = dailyData(), t = dayKey(); return d.last === t || d.last === dayBefore(t) ? d.streak : 0; };
function startDaily() {
  closeModal(); tut = null; useRound(0);
  const key = dayKey();
  run = { v: 2, daily: key, level: 1, money: 0, jokers: [], ups: [], lv: {}, wordsThisRun: [], recent: [], found: [], famDone: [], enchants: [], won: false };
  withSeed(hashStr('morpho-daily-' + key), () => {
    const fixed = pick(ACT.families), twist = pick(DAILY_TWISTS);
    round = { n: 1, boss: null, kind: 'root', fixed, target: 0, score: 0, plays: 4, discards: 3, hints: 1, hand: [], slotType: layoutFor('root', fixed), chain: [], dmode: false, dsel: [], hl: null, msg: '', pinTile: { id: 0, text: fixed, hi: -1 }, played: new Set(), focus: null, newWords: [], levelWords: [], streak: 0, lastSufs: [], daily: twist, t0: Date.now() };
    round.slotType.forEach(t => round.hand.push(newTile(t)));
    ensureSolvable(4); pickFocus();
  });
  // star goals fit the day's root: 50%, 80% and 115% of what its 4 best words would score on their own
  const best4 = ACT.fam[round.fixed].map(w => {
    const e = BY_WORD.get(w), seq = pathSeq(e, round.fixed); if (!seq) return 0;
    const res = scoreChain(seq.map(t => t === round.fixed ? round.pinTile : { id: 0, text: t })), last = res.rungs[res.rungs.length - 1];
    return last ? last.score : 0;
  }).sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b, 0);
  round.stars = [0.5, 0.8, 1.15].map(f => Math.max(10, Math.round(best4 * f / 10) * 10));
  round.target = round.stars[2];
  goTo('play');
  const r = round, tw = r.daily, done = dailyData().last === key;
  modal('Daily challenge', `<p class="center">Today's root: <span class="pin">${esc(r.fixed)}</span></p>
    <p class="center"><b>${esc(tw.name)}:</b> ${esc(tw.desc)}</p>
    <div class="daily-stars">${r.stars.map((s, i) => `<span>${badge('star').repeat(i + 1)}<b>${s.toLocaleString()}</b></span>`).join('')}</div>
    <p class="center dim">${r.plays} plays · score as much as you can${done ? ' · already done today, this one is practice' : ''}</p>`, [{ label: 'Start', cls: 'btn-blue' }]);
}
function dailyEnd() {
  logLevel('done');
  const key = run.daily, sc = round.score, stars = round.stars.filter(s => sc >= s).length, d = dailyData(), first = d.last !== key;
  let got = 0;
  if (first) { d.streak = d.last === dayBefore(key) ? d.streak + 1 : 1; d.last = key; got = [10, 30, 60, 100][stars]; addXP(got); }
  d.best = d.best || {}; d.best[key] = Math.max(d.best[key] || 0, sc);
  Object.keys(d.best).sort().slice(0, -14).forEach(k => delete d.best[k]);
  store.set('daily', d);
  if (stars) { confetti(30 + stars * 20); [523, 659, 784, 1047].slice(0, stars + 1).forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, i * 0.09)); }
  else { tone(220, 0.3, 'triangle', 0.08); }
  const now = new Date(), mid = new Date(now); mid.setHours(24, 0, 0, 0);
  const left = Math.max(0, mid - now), hh = Math.floor(left / 3600000), mm = Math.floor(left % 3600000 / 60000);
  modal(stars === 3 ? 'Perfect day!' : stars ? 'Daily done!' : 'Daily done', `<div class="lose-mascot">${mascot(stars ? 'cheer' : 'sad')}</div>
    <div class="daily-result">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}">${badge(i < stars ? 'star' : 'starOff')}</span>`).join('')}</div>
    <div class="miss-num center"><b>${sc.toLocaleString()}</b> points</div>
    <div class="pay-row"><span>Best today</span><span class="amt">${d.best[key].toLocaleString()}</span></div>
    <div class="pay-row"><span>Daily streak</span><span class="amt"><i class="flame"></i>${d.streak} day${d.streak === 1 ? '' : 's'}</span></div>
    <div class="pay-row"><span>XP</span><span class="amt">${first ? `+${got}` : 'practice'}</span></div>
    <p class="center dim">New challenge in ${hh}h ${mm}m. Come back tomorrow to keep your streak!</p>`,
    [{ label: 'Menu', cls: 'btn-blue', fn: () => { closeModal(); run = null; round = null; goTo('title'); } }], true);
}
function layoutFor(kind, fixed) {
  const types = kind === 'root' ? ['P', 'S'] : ['R', 'P', 'S'], out = [];
  types.forEach(t => { const n = ROWS - (kind === 'affix' && typeOf(fixed) === t ? 1 : 0); for (let i = 0; i < n; i++) out.push(t); });
  return out;
}
function randomText(type) {
  let pool = ACT.pool[type].filter(x => x !== round.fixed && !round.hand.some(a => a && a.text === x));
  if (!pool.length) pool = ACT.pool[type];
  if (type === 'R') {
    const strong = pool.filter(x => (ACT.fam[x] || []).length >= 3);
    if (strong.length) pool = strong;
    const w = tierWeights(anteOf(round.n)), wp = [];
    pool.forEach(x => { for (let i = 0; i < w[tierOf(x)]; i++) wp.push(x); });
    if (wp.length) return pick(wp);
  }
  const fit = fam() && ACT.fam[round.fixed] ? new Set(ACT.fam[round.fixed].flatMap(w => BY_WORD.get(w).parts)) : null;
  return wpick(pool, pool.map(x => Math.sqrt(ACT.use[x] || 1) * ((ACT.use[x] || 1) <= 2 ? 0.5 : 1) * (fit && fit.has(x) ? 4 : 1)));
}
function newTile(type) {
  const t = mkTile(randomText(type));
  if (anteOf(round.n) >= 2 && Math.random() < GEM_SPAWN) makeGem(t, type === 'R' ? pick(['amber', 'crystal']) : pick(['amber', 'crystal', 'opal']));
  return t;
}
function makeGem(t, g) { t.gem = g; if (g === 'opal') { t.text = '?'; t.as = null; } }
// playable words from the hand. needPin: only words that use the pinned tile.
function findWords(needPin) {
  const res = [];
  for (const e of ACT.words) {
    if (round.played.has(e.word)) continue;
    const need = e.parts.slice();
    let usesPin = false;
    if (round.fixed) {
      const k = need.indexOf(round.fixed);
      if (k >= 0) { need.splice(k, 1); usesPin = true; } else if (fam() || needPin) continue;
    }
    if (!need.length || need.length > maxSel() + (usesPin && !fam() ? 1 : 0)) continue;
    if (!pathSeq(e, fam() ? round.fixed : null)) continue;
    const used = new Set(), idxs = [];
    let ok = true;
    for (const p of need) {
      const i = round.hand.findIndex((t, k) => !used.has(k) && t && t.text === p);
      if (i < 0) { ok = false; break; }
      used.add(i); idxs.push(i);
    }
    if (ok) res.push({ entry: e, idxs, usesPin });
  }
  return res;
}
const uniq = f => [...new Set(f.map(x => x.entry.word))];
// never leave the player stuck: put in tiles until at least `min` words (using the pin) can be made
// only: the hand slots it may change (the ones just refilled), so tiles the player kept never change by themselves
function ensureSolvable(min, only) {
  const can = i => !only || only.includes(i);
  const needPin = !!round.fixed;
  for (let tries = 0; tries < 10; tries++) {
    if (findWords(needPin).filter(x => !bossZero(x.entry)).length >= min) return;
    let bestW = null;
    for (const e of shuffle(ACT.words)) {
      if (round.played.has(e.word) || bossZero(e)) continue;
      if (needPin && !e.parts.includes(round.fixed)) continue;
      if (!pathSeq(e, fam() ? round.fixed : null)) continue;
      const ps = e.parts.slice();
      if (needPin) ps.splice(ps.indexOf(round.fixed), 1);
      if (!ps.length || ps.length > MAXTILES - 1) continue;
      if (fam() && ps.some(p => typeOf(p) === 'R')) continue;
      const free = round.hand.map(() => true), need = [];
      for (const p of ps) { const i = round.hand.findIndex((t, k) => free[k] && t.text === p); if (i >= 0) free[i] = false; else need.push(p); }
      if (only) { const open = { P: 0, R: 0, S: 0 }; only.forEach(i => { if (free[i] && !round.hand[i].gem) open[round.slotType[i]]++; }); if (need.some(p => --open[typeOf(p)] < 0)) continue; }
      if (!bestW || need.length < bestW.need.length) bestW = { need, free };
      if (need.length <= 1) break;
    }
    if (!bestW) return;
    const junk = shuffle(bestW.free.map((f, i) => f && can(i) && !round.hand[i].gem ? i : -1).filter(i => i >= 0));
    bestW.need.forEach(p => { const at = junk.findIndex(j => round.slotType[j] === typeOf(p)); if (at >= 0) round.hand[junk.splice(at, 1)[0]] = mkTile(p); });
  }
}
/* ---------- review: words from the Collection not made for a while, and words missed when a run ended, come back ----------
   wordClock counts every word made; lastMade says when each word was last made; missed holds the words shown after a loss */
const REVIEW_AFTER = 40;
let wordClock = store.get('wordclock', 0), lastMade = store.get('lastmade', {}), missed = store.get('missed', []);
const isDue = w => missed.includes(w) || (wordbook.has(w) && wordClock - (lastMade[w] || 0) >= REVIEW_AFTER);
// sometimes puts the parts of one due word into the slots just dealt; tiles the player kept never change
function plantReview(idxs, chance) {
  if (run.daily || run.tutorial || Math.random() >= chance) return;
  for (const e of shuffle(ACT.words.filter(e => isDue(e.word) && !round.played.has(e.word) && !bossZero(e)))) {
    if (fam() && !e.parts.includes(round.fixed)) continue;
    if (!pathSeq(e, fam() ? round.fixed : null)) continue;
    const need = e.parts.slice(), at = need.indexOf(round.fixed); if (at >= 0) need.splice(at, 1);
    if (!need.length || need.length > maxSel()) continue;
    const used = new Set(), put = [];
    const ok = need.every(p => {
      let i = round.hand.findIndex((t, k) => !used.has(k) && t.text === p);
      if (i < 0) { i = idxs.find(k => !used.has(k) && !round.hand[k].gem && round.slotType[k] === typeOf(p)); if (i === undefined) return false; put.push([i, p]); }
      used.add(i); return true;
    });
    if (!ok) continue;
    put.forEach(([i, p]) => { round.hand[i] = mkTile(p); });
    return e.word;
  }
}
// words the hand could make, kept for the "could have made" list after a loss
function noteCould() { if (round.kind) round.could = [...new Set([...(round.could || []), ...findWords(false).filter(x => !bossZero(x.entry)).map(x => x.entry.word)])]; }
function missedWords() {
  noteCould();
  const now = new Set(findWords(false).map(x => x.entry.word)), rank = w => (wordbook.has(w) ? 0 : 4) + (now.has(w) ? 2 : 0) + BY_WORD.get(w).parts.length * 0.5;
  const out = [], roots = new Set();
  // one word from each root first, so the three words differ
  for (const pass of [0, 1]) for (const w of round.could.filter(w => !round.played.has(w)).sort((a, b) => rank(b) - rank(a))) {
    const rt = BY_WORD.get(w).parts.find(p => typeOf(p) === 'R');
    if (out.length >= 3 || out.includes(w) || (!pass && roots.has(rt))) continue;
    out.push(w); roots.add(rt);
  }
  return out;
}
function pickFocus() {
  const have = uniq(findWords(false).filter(x => !bossZero(x.entry))).map(w => BY_WORD.get(w).pos);
  if (round.focus && have.includes(round.focus)) return;
  round.focus = have.length ? pick(have) : null;
}

/* ---------- run & level flow ---------- */
/* ---------- class playtest log: off unless the page sets window.MORPHO_LOG (the Netlify student copy does).
   Each finished level sends one row to the teacher's Google Sheet: who is playing (school + nickname), where (round,
   stage, level), how it went, and the words made. Rows wait on the device until they can be sent. ---------- */
const LOG = window.MORPHO_LOG || null;
let player = store.get('player', null);
const logQueue = store.get('logq', []);
function logSend() {
  if (!LOG || !logQueue.length || navigator.onLine === false) return;
  const batch = logQueue.splice(0, 25); store.set('logq', logQueue);
  // keepalive lets a send finish even if the student closes the page, so a row Google already has is not queued again
  fetch(LOG, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ rows: batch }) })
    .catch(() => { logQueue.unshift(...batch); store.set('logq', logQueue); });
}
function logLevel(result) {
  if (!LOG || !player || !run || !round || run.tutorial || round.logged) return;
  round.logged = true; // one row per level, however the level ends
  run.id = run.id || Math.random().toString(36).slice(2, 8);
  const daily = !!run.daily;
  logQueue.push({ time: new Date().toISOString(), school: player.school, nickname: player.nick, device: player.device, run: run.id,
    mode: (daily ? 'daily' : run.eternity ? 'eternity' : 'round') + (run.easy ? ' (easy)' : ''), round: daily ? '' : roundName(), stage: daily ? '' : anteOf(run.level), level: daily ? '' : posOf(run.level) + 1,
    boss: round.boss ? round.boss.name : '', goal: round.target, score: round.score, result, playsLeft: round.plays,
    seconds: Math.round((Date.now() - (round.t0 || Date.now())) / 1000), words: [...new Set(round.levelWords || [])].join(' ') });
  store.set('logq', logQueue); logSend();
}
addEventListener('online', logSend);
setTimeout(logSend, 3000);
// when a run ends (the first, then every third), an optional box asks what was confusing or broken; answers go to the Feedback tab
function fbHTML(result) {
  if (!LOG || !player || !run || run.tutorial || run.daily) return '';
  const n = store.get('fbRuns', 0) + 1; store.set('fbRuns', n);
  if ((n - 1) % 3) return '';
  return `<div class="fb-card" data-result="${result}"><b>Anything confusing or broken?</b><span>Optional. Your teacher reads these.</span>
    <textarea class="fb-text" maxlength="500" rows="3" placeholder="Type here..."></textarea>
    <div class="fb-row"><button class="btn btn-blue fb-send">Send</button><button class="btn btn-ghost fb-skip">Skip</button></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.fb-send, .fb-skip'); if (!b) return;
  const card = b.closest('.fb-card'), txt = card.querySelector('.fb-text').value.trim();
  if (b.classList.contains('fb-skip') || !txt || !player) { card.remove(); return; }
  const lvl = round ? round.n : run ? run.level : 1;
  logQueue.push({ kind: 'feedback', time: new Date().toISOString(), school: player.school, nickname: player.nick, device: player.device, run: (run && run.id) || '',
    round: run ? roundName() : '', stage: anteOf(lvl), level: posOf(lvl) + 1, result: card.dataset.result, comment: txt });
  store.set('logq', logQueue); logSend();
  card.innerHTML = '<b>Thanks! Sent to your teacher.</b>'; tone(880, 0.08, 'sine', 0.08);
});
// the student copy asks once who is playing; the title shows it with a way to change it
function askPlayer(then) {
  modal('Who is playing?', `<p class="center">Your teacher will see your levels and words under these names.</p>
    <label class="pl-f"><span>School</span><input id="plSchool" maxlength="40" autocomplete="off" value="${esc((player && player.school) || '')}"></label>
    <label class="pl-f"><span>Nickname</span><input id="plNick" maxlength="24" autocomplete="off" value="${esc((player && player.nick) || '')}"></label>
    <p class="pl-err" id="plErr"></p>`, [{ label: 'Save', cls: 'btn-blue', fn: () => {
      const s = $('plSchool').value.trim(), n = $('plNick').value.trim();
      if (!s || !n) { $('plErr').textContent = 'Please fill in both.'; return; }
      player = { school: s, nick: n, device: (player && player.device) || Math.random().toString(36).slice(2, 10) };
      store.set('player', player); closeModal(); playerTag(); if (then) then();
    } }].concat(player ? [{ label: 'Cancel', cls: 'btn-ghost' }] : []), !player);
}
function playerTag() {
  const t = $('playerTag'); if (!t) return;
  t.hidden = !LOG || !player;
  if (LOG && player) { t.innerHTML = `Playing as <b></b> · <u>change</u>`; t.querySelector('b').textContent = `${player.nick} (${player.school})`; }
}
function startRun(k = 0) {
  run = { v: 2, level: 1, money: 4 + startBonus(), jokers: [], ups: [], lv: {}, wordsThisRun: [], recent: [], found: [], famDone: [], enchants: [], won: false, round: k, total: 0, eternity: false, easy: easyMode };
  document.querySelector('.app').style.setProperty('--rc', ROUNDS[k].c);
  useRound(k);
  startRound();
}
// The goal for the level about to start. The table is the least it can be; a strong run raises it, so one word rarely ends a level:
//  Family: a little above the best single word this root can make with the power-ups you own, but never more than 75% of the whole family (60% on the first level)
//  Affix, Boss: a multiple of your best play in each of the last three levels
function levelGoal(n) {
  const boss = round.boss; let g = target(n);
  if (round.kind === 'root') {
    let top = 0; const all = new Map();
    ACT.fam[round.fixed].forEach(w => {
      const e = BY_WORD.get(w), seq = pathSeq(e, round.fixed); if (!seq || seq.length > MAXTILES || seq.filter(t => typeOf(t) === 'R').length > 1) return;
      const res = scoreChain(seq.map(t => t === round.fixed ? round.pinTile : { id: 0, text: t }));
      top = Math.max(top, res.total); res.rungs.forEach(x => all.set(x.entry.word, x.score));
    });
    const whole = [...all.values()].reduce((a, b) => a + b, 0);
    if (run.lastBase != null && top > run.lastBase) top *= 1 + HEAT_STEP * Math.min(HEAT_MAX, (run.heat || 0) + 1);
    if (top) g = Math.min(Math.max(g, top * 1.1), whole * (n === 1 ? 0.6 : 0.75));
  } else {
    if (boss) g *= boss.goal;
    const pk = run.peaks || [];
    if (pk.length && !(boss && (boss.id === 'oneshot' || boss.id === 'cut'))) {
      const avg = pk.reduce((a, b) => a + b, 0) / pk.length;
      g = Math.max(g, avg * (boss ? 1.4 * boss.goal * (boss.id === 'fuse' ? 0.85 : 1) : 1.7));
    }
  }
  if (run.easy) g *= round.kind === 'root' ? EASY_FAMILY : EASY_GOAL;
  return Math.max(50, Math.round(g / 10) * 10);
}
function startRound() {
  const n = run.level, a = anteOf(n);
  if (tqOn()) useToeic();
  if (posOf(n) < 2 && !run.nextBoss) run.nextBoss = drawBoss();
  const boss = posOf(n) === 2 ? takeBoss() : null;
  const kind = boss ? 'mix' : posOf(n) === 0 ? 'root' : 'affix';
  let fixed = null;
  if (kind === 'root') {
    const want = a <= 2 ? 1 : a <= 5 ? 2 : 3;
    let pool = ACT.families.filter(t => !run.recent.includes(t) && tierOf(t) === want);
    if (!pool.length) pool = ACT.families.filter(t => !run.recent.includes(t));
    // roots with more words first: in a small family one long word is most of the family, which ends the level at once
    const big = pool.filter(t => ACT.fam[t].length >= 6);
    fixed = pick(big.length >= 3 ? big : pool);
  }
  if (kind === 'affix') fixed = pick(ACT.affixes.filter(t => !run.recent.includes(t)));
  if (fixed) run.recent = [...run.recent.slice(-5), fixed];
  const upP = hasUp('play') ? 1 : 0;
  let plays = 4 + (hasJoker('extraplay') ? 1 : 0) + upP, discards = 3 + (hasJoker('recycler') ? 1 : 0) + (hasUp('disc') ? 1 : 0);
  if (boss && boss.id === 'fuse') plays = 3 + (hasJoker('extraplay') ? 1 : 0) + upP;
  if (run.easy) plays++;
  if (boss && boss.id === 'nodo') discards = 1;
  if (boss && boss.id === 'oneshot') plays = 1;
  const old = boss && boss.id === 'again' ? [...new Set(run.wordsThisRun)] : [];
  round = { n, boss, kind, fixed, old, usedAff: [], target: 0, score: 0, plays, discards, hints: 1 + (hasUp('hint') ? 1 : 0) + (run.easy ? 1 : 0), hand: [], slotType: layoutFor(kind, fixed), chain: [], dmode: false, dsel: [], hl: null, msg: '', pinTile: fixed ? { id: 0, text: fixed, hi: -1 } : null, played: new Set(old), focus: null, newWords: [], levelWords: [], streak: 0, lastSufs: [], t0: Date.now() };
  round.slotType.forEach(t => round.hand.push(newTile(t)));
  // Enchant cards bought in the Shop turn tiles of this hand into gems
  (run.enchants || []).forEach(g => {
    const cand = round.hand.map((t, i) => i).filter(i => !round.hand[i].gem && (g !== 'opal' || round.slotType[i] !== 'R'));
    if (cand.length) makeGem(round.hand[pick(cand)], g);
  });
  const enchanted = (run.enchants || []).length;
  run.enchants = [];
  plantReview(round.hand.map((_, i) => i), 0.5);
  ensureSolvable(4);
  if (enchanted) setTimeout(() => toast(`${enchanted} enchanted tile${enchanted > 1 ? 's' : ''} in your hand`), 400);
  pickFocus();
  round.target = levelGoal(n); // after the hand: the bonus part of speech counts toward the best word
  goTo('play');
  levelIntro();
}
// One short card: where you are in the ante, what is special, and the goal
function levelIntro() {
  const r = round;
  if (posOf(r.n) === 0 && r.n > 1) { banner(`STAGE ${anteOf(r.n)}`, 'gold'); tone(523, 0.12, 'triangle', 0.12); tone(784, 0.2, 'triangle', 0.12, 0.1); setTimeout(() => { if (round === r) levelIntro0(); }, 2200); }
  else if (r.boss) { setTimeout(() => { if (round === r) bossSlam(r); }, still ? 0 : 420); }
  else levelIntro0();
}
// the boss card is the whole intro on a boss level: villain, rule, goal and Start. It stays until Start is pressed
function bossSlam(r) {
  const app = document.querySelector('.app'), b = r.boss, s = document.createElement('div');
  app.querySelectorAll('.boss-slam').forEach(x => x.remove());
  s.className = 'boss-slam';
  s.innerHTML = `<div class="bc" role="dialog" aria-modal="true" aria-label="Boss: ${esc(b.name)}">${villain(b.id)}<b class="bs-name" data-t="${esc(b.name)}">${esc(b.name)}</b><span>${esc(b.desc)}</span>
    <div class="bs-goal" aria-label="Goal ${r.target}"><strong>${r.target.toLocaleString()}</strong></div>
    <button class="btn btn-blue">Start</button></div>`;
  app.appendChild(s);
  const go = s.querySelector('.btn');
  go.addEventListener('click', () => { if (s.classList.contains('out')) return; tone(620, 0.09); s.classList.add('out'); setTimeout(() => s.remove(), still ? 0 : 260); });
  setTimeout(() => go.focus({ preventScroll: true }), 600);
  tone(196, 0.3, 'sawtooth', 0.06);
  setTimeout(() => { tone(80, 0.28, 'sine', 0.3); tone(55, 0.4, 'triangle', 0.22, 0.02); buzz(70); }, 330);
}
function levelIntro0() {
  const r = round, f = r.fixed, p = posOf(r.n);
  const dots = ['Family', 'Affix', 'Boss'].map((n, i) => `<span class="${i < p ? 'done' : i === p ? 'on' : ''}${i === 2 ? ' boss' : ''}"><i></i>${n}</span>`).join('');
  const line = r.kind === 'root' ? '' : `Use <span class="pin">${esc(affixForm(f))}</span> for +${PIN_BONUS} Boost`;
  modal(stageLevel(r.n), `<div class="intro-round">${esc(roundName())}${tqOn() && !run.eternity ? ` · ${tqTopic() < 0 ? 'All topics' : esc(TOEIC_TOPICS[tqTopic()])}` : ''}${run.easy ? ' · Easy' : ''}</div><div class="ante-dots">${dots}</div><div class="goal-hl"><span>Goal</span><b>${r.target.toLocaleString()}</b></div>${line ? `<p class="center intro-line">${line}</p>` : ''}`, [{ label: 'Start', cls: 'btn-blue' }]);
}
function refill(idxs) {
  noteCould();
  idxs.forEach(i => { round.hand[i] = newTile(round.slotType[i]); });
  plantReview(idxs, 0.25);
  ensureSolvable(2, idxs);
  // a hand with no word left at all would end the run, so only then may another tile change, and the player is told
  if (!findWords(!!round.fixed).some(x => !bossZero(x.entry)) && !findWords(false).some(x => !bossZero(x.entry))) {
    const was = round.hand.map(t => t.id); ensureSolvable(1);
    if (round.hand.some((t, i) => t.id !== was[i])) { refill.rescued = (refill.rescued || 0) + 1; setTimeout(() => toast('No words left, so a tile was swapped for you'), 500); }
  }
  pickFocus();
}

/* ---------- scoring ---------- */
function tileChips(text) {
  const t = typeOf(text), b = round.boss && round.boss.id;
  if ((b === 'silents' && t === 'S') || (b === 'silentp' && t === 'P')) return 0;
  return 2 + 2 * text.length + (t === 'R' ? 4 : 0);
}
// Every rung (each word reached on the way up) scores like its own word.
function scoreChain(tiles) {
  const rungs = [], seen = new Set(round.played);
  let playedN = round.played.size - (round.old || []).length, total = 0;
  for (let k = 1; k <= tiles.length; k++) {
    const sub = tiles.slice(0, k), entry = wordFor(sub.map(t => t.text));
    if (!entry) break;
    const spelled = entry.parts.map(p => sub.find(t => t.text === p));
    const fresh = !seen.has(entry.word), cat = catOf(sub), st = catStats(cat);
    let chips = st.c, mult = st.m, focusHit = false;
    const steps = [];
    if (!fresh) { rungs.push({ entry, tiles: spelled, cat, steps: [{ k: 'base', chips: 0, mult: 0 }], score: 0, fresh, chips: 0, mult: 0 }); continue; }
    if (bossZero(entry)) { rungs.push({ entry, tiles: spelled, cat, steps: [{ k: 'base', chips: 0, mult: 0 }], score: 0, fresh, zero: true, chips: 0, mult: 0 }); seen.add(entry.word); playedN++; continue; }
    steps.push({ k: 'base', chips, mult, label: CATS[cat].n + (st.l ? ` Lv.${st.l + 1}` : '') });
    chips += sub.reduce((s, t) => s + tileChips(t.text), 0);
    steps.push({ k: 'tiles', chips, mult });
    const ctx = { tiles: spelled, word: entry.word, pos: entry.pos, has: {}, last: round.plays === 1, played: playedN, known: wordbook.size };
    sub.forEach(t => { ctx.has[typeOf(t.text)] = true; });
    run.jokers.forEach((id, ji) => {
      const j = JBY[id]; if (!j.calc || bossIs('cut')) return;
      const r = j.calc(ctx); if (!r) return;
      if (r.chips) chips += r.chips;
      if (r.mult) mult += r.mult;
      if (r.xmult) mult = Math.round(mult * r.xmult * 100) / 100;
      steps.push({ k: 'joker', ji, add: r, chips, mult });
    });
    if (round.focus && entry.pos === round.focus) { focusHit = true; mult += FOCUS_BONUS; steps.push({ k: 'bonus', tag: POS_NAME[entry.pos], add: { mult: FOCUS_BONUS }, chips, mult }); }
    const tw = round.daily;
    if (tw) {
      const nS = sub.filter(t => typeOf(t.text) === 'S').length, nP = sub.filter(t => typeOf(t.text) === 'P').length;
      if (tw.id === 'suf' && nS) { chips += 10 * nS; steps.push({ k: 'bonus', tag: tw.name, add: { chips: 10 * nS }, chips, mult }); }
      if (tw.id === 'pre' && nP) { chips += 10 * nP; steps.push({ k: 'bonus', tag: tw.name, add: { chips: 10 * nP }, chips, mult }); }
      if (tw.id === 'long' && sub.length >= 3) { mult += 5; steps.push({ k: 'bonus', tag: tw.name, add: { mult: 5 }, chips, mult }); }
      if (tw.pos && entry.pos === tw.pos) { mult += 10; steps.push({ k: 'bonus', tag: tw.name, add: { mult: 10 }, chips, mult }); }
    }
    if (round.kind === 'affix' && sub.some(t => t.hi === -1)) { mult += PIN_BONUS; steps.push({ k: 'bonus', tag: 'pinned ' + TYPE_NAME[typeOf(round.fixed)], add: { mult: PIN_BONUS }, chips, mult }); }
    const shared = sub.filter(t => typeOf(t.text) === 'S' && round.lastSufs.includes(t.text));
    if (shared.length) { const b = STREAK_STEP * (round.streak + 1); mult += b; steps.push({ k: 'bonus', tag: `${affixForm(shared[0].text)} streak`, add: { mult: b }, chips, mult }); }
    const cr = sub.filter(t => t.gem === 'crystal').length;
    if (cr) { const x = Math.pow(2, cr); mult = Math.round(mult * x * 100) / 100; steps.push({ k: 'bonus', tag: 'Crystal', add: { xmult: x }, chips, mult }); }
    const score = Math.round(chips * mult);
    seen.add(entry.word); playedN++; total += score;
    rungs.push({ entry, tiles: spelled, cat, steps, score, fresh, focusHit, chips, mult });
  }
  return { rungs, total };
}
const fmtMult = m => (Math.round(m * 100) / 100).toString();

/* ---------- the chain ---------- */
function chainTiles() {
  const out = [];
  if (fam()) out.push(round.pinTile);
  round.chain.forEach(c => out.push(c === -1 ? round.pinTile : { ...round.hand[c], text: tt(round.hand[c]), hi: c }));
  return out;
}
function tapTile(i) {
  if (busy) return;
  if (tutBlocked('tile', round.hand[i].text)) return;
  if (round.dmode) {
    const at = round.dsel.indexOf(i);
    if (at >= 0) round.dsel.splice(at, 1); else round.dsel.push(i);
    tone(420 + round.dsel.length * 40, 0.05, 'sine', 0.06);
    renderPlay(); return;
  }
  round.hl = null;
  const at = round.chain.indexOf(i);
  if (at >= 0) { if (at === round.chain.length - 1) undo(); else toast('Remove the last tile first'); return; }
  tryAdd(i);
}
function clearChain() {
  round.chain.forEach(c => { if (c >= 0 && round.hand[c].gem === 'opal') round.hand[c].as = null; });
  round.chain = [];
}
// Opal: list every prefix or suffix that makes a real next word, and let the player choose
function opalPick(c) {
  const cur = chainTiles();
  if (cur.length >= MAXTILES) { toast(`A word can have ${MAXTILES} parts at most`); return; }
  if (!cur.length) { nope(c, 'Start with a root word'); return; }
  const base = cur.map(t => t.text);
  const opts = [...POOL.P, ...POOL.S].filter(x => !base.includes(x)).map(x => ({ x, e: wordFor([...base, x]) })).filter(o => o.e)
    .sort((a, b) => round.played.has(a.e.word) - round.played.has(b.e.word) || b.e.word.length - a.e.word.length);
  if (!opts.length) { nope(c, 'No prefix or suffix fits here yet'); return; }
  modal('Opal', '<p class="center">Choose what this Opal becomes.</p>', opts.slice(0, 7).map(o => ({
    label: `${affixForm(o.x)} → ${o.e.word}${round.played.has(o.e.word) ? ' (played)' : ''}`, cls: 'btn-slate',
    fn: () => { closeModal(); round.hand[c].as = o.x; round.chain.push(c); round.msg = wordWarn(o.e); tone(880, 0.1, 'sine', 0.1); renderPlay(); }
  })).concat([{ label: 'Cancel', cls: 'btn-ghost' }]));
}
function wordWarn(e) {
  const m = round.played.has(e.word) ? playedMsg(e.word) : bossZero(e) || (bossIs('toll') && !e.root && e.pos === round.boss.pos ? `${POS_NAME[e.pos][0].toUpperCase() + POS_NAME[e.pos].slice(1)}: costs $2.` : '');
  return m ? `<span class="warn">${esc(m)}</span>` : '';
}
function tryAdd(c) {
  if (c >= 0 && round.hand[c].gem === 'opal') { opalPick(c); return; }
  const cur = chainTiles(), text = c === -1 ? round.fixed : round.hand[c].text;
  if (cur.length >= MAXTILES) { toast(`A word can have ${MAXTILES} parts at most`); return; }
  if (!cur.length && typeOf(text) !== 'R') { nope(c, 'Start with a root word'); return; }
  const e = wordFor([...cur.map(t => t.text), text]);
  if (!e) { nope(c, `${cur.map(t => t.text).concat(text).join(' + ')} is not a word`); return; }
  const srcEl = c === -1 ? document.querySelector('[data-pin]') : document.querySelector(`[data-i="${c}"]`);
  const srcRect = srcEl && srcEl.getBoundingClientRect(), prevE = cur.length ? wordFor(cur.map(t => t.text)) : null;
  round.chain.push(c); round.msg = '';
  tone(660 + round.chain.length * 90, 0.07, 'sine', 0.11); tone(990 + round.chain.length * 90, 0.1, 'sine', 0.09, 0.06); buzz(6);
  round.msg = wordWarn(e);
  renderPlay();
  const el = c === -1 ? document.querySelector('[data-pin]') : document.querySelector(`[data-i="${c}"]`);
  if (el) { bounce(el, 'yay'); sparkle(el, 6); }
  eyeReact('happy', 800);
  flyTile(srcRect, text, c === -1 ? 0 : round.hand[c].id);
  if (prevE && prevE.pos !== e.pos) posTag(prevE.pos, e.pos);
}
// the tapped tile flies from the hand into its place in the word
function flyTile(src, text, tid) {
  const dst = document.querySelector(`#slotsRow [data-tid="${tid}"]`);
  if (still || !src || !dst) return;
  const app = document.querySelector('.app'), o = app.getBoundingClientRect(), d = dst.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'fly-tile ' + { P: 'prefix', R: 'root', S: 'suffix' }[typeOf(text)];
  f.textContent = text;
  Object.assign(f.style, { left: src.left - o.left + 'px', top: src.top - o.top + 'px', width: src.width + 'px', height: src.height + 'px' });
  app.appendChild(f); dst.style.visibility = 'hidden';
  const dx = d.left - src.left, dy = d.top - src.top, tilt = dx > 0 ? 8 : -8;
  if (f.animate) {
    f.style.transition = 'none';
    f.animate([
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', width: src.width + 'px', height: src.height + 'px' },
      { transform: `translate(${dx * .45}px, ${dy * .45 - 46}px) rotate(${tilt}deg) scale(1.12)`, offset: .45 },
      { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1)`, width: d.width + 'px', height: d.height + 'px' }
    ], { duration: 420, easing: 'cubic-bezier(.45, 0, .25, 1)', fill: 'forwards' });
  }
  setTimeout(() => { f.remove(); dst.style.visibility = ''; bounce(dst, 'land'); }, 430);
}
/* ---------- googly eyes on the root card ---------- */
let eyeMood = '', eyeMoodT = 0, eyeLook = [0, 0], lastPoint = 0;
const eyesHTML = cls => `<div class="geyes ${cls}${eyeMood ? ' ' + eyeMood : ''}" aria-hidden="true"><span class="ge"><i></i></span><span class="ge"><i></i></span></div>`;
function setLook(x, y) { eyeLook = [x, y]; document.querySelectorAll('.geyes i').forEach(i => { i.style.transform = `translate(${x * 100}%, ${y * 100}%)`; }); }
// the eyes follow the finger
function lookAt(px, py) {
  const g = document.querySelector('.geyes'); if (!g) return;
  const r = g.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 80) * 0.55;
  setLook(dx / d * k, dy / d * k);
}
// happy squint on a real word, wide eyes on a tile that doesn't fit
function eyeReact(mood, ms = 700) {
  eyeMood = mood; clearTimeout(eyeMoodT);
  document.querySelectorAll('.geyes').forEach(g => { g.classList.remove('happy', 'wide'); g.classList.add(mood); });
  eyeMoodT = setTimeout(() => { eyeMood = ''; document.querySelectorAll('.geyes').forEach(g => g.classList.remove('happy', 'wide')); }, ms);
}
document.addEventListener('pointerdown', e => { lastPoint = Date.now(); lookAt(e.clientX / fitS, e.clientY / fitS); }, true);
document.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') { lastPoint = Date.now(); lookAt(e.clientX / fitS, e.clientY / fitS); } }, true);
// idle: glance somewhere new every few seconds
setInterval(() => {
  if (still || document.hidden || Date.now() - lastPoint < 2500) return;
  const a = Math.random() * Math.PI * 2, k = Math.random() * 0.5;
  setLook(Math.cos(a) * k, Math.sin(a) * k * 0.6);
}, 2600);
// the word's letters; when a suffix changes the spelling (happy + ness, make + ing), the changed letters flip or drop off so the rule is visible
// When a suffix changes the spelling, scissors snip away the letters that go, new letters drop in, and the suffix slides up
// to close the gap: cooperate+ion cuts e · happy+ness cuts y, drops in i · stop+able drops in a second p · sustainable+ity cuts le, drops in il
const SNIP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><g class="b1"><path d="M12 12L22 5"/><path d="M8.3 15.6L12 12"/><circle cx="6" cy="18" r="3"/></g><g class="b2"><path d="M12 12L22 19"/><path d="M8.3 8.4L12 12"/><circle cx="6" cy="6" r="3"/></g><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>';
function titleHTML(w, prevW, tiles, grew) {
  const L = (ch, k, cls = '') => `<span${cls ? ` class="${cls}"` : ''} style="--k:${k}">${esc(ch)}</span>`;
  const plain = () => [...w].map((ch, k) => L(ch, k)).join('');
  const addK = tiles.length ? tiles[tiles.length - 1].text : '', add = showP(addK);
  if (still || !grew || !prevW || typeOf(addK) !== 'S' || w === prevW + add || !w.endsWith(add)) return plain();
  // line the new word (without its suffix) up against the old word: what differs is cut, and what is new drops in
  const base = w.slice(0, w.length - add.length);
  let i = 0; while (i < prevW.length && i < base.length && prevW[i] === base[i]) i++;
  const cut = prevW.slice(i), ins = base.slice(i);
  if (!cut && !ins) return plain();
  return [...base.slice(0, i)].map((ch, k) => L(ch, k)).join('')
    + `<span class="snip" aria-hidden="true">${SNIP_SVG}</span>`
    + (cut ? `<span class="cut" aria-hidden="true">${esc(cut)}</span>` : '')
    + [...ins].map((ch, k) => L(ch, i + k, 'ins')).join('')
    + [...add].map((ch, k) => L(ch, i + ins.length + k, 'suf')).join('');
}
// after the snip the cut letters leave the word for good, so PLAY's letter ripple cannot bring them back
function settleTitle() {
  clearTimeout(settleTitle.t);
  // the letters' hop-in is over by now; dropping wave with snipping keeps them from hopping in a second time
  const wt = $('wordTitle'); wt.querySelectorAll('.snip, .cut').forEach(e => e.remove()); wt.classList.remove('wave', 'snipping');
}
// "verb → adjective" when a suffix changes the part of speech
function posTag(from, to) {
  const st = $('scoreStage'), ul = $('wordUnderline'), low = !ul.offsetParent, u = (low ? $('wordTrail') : ul).getBoundingClientRect(), s = st.getBoundingClientRect(), t = document.createElement('div');
  st.querySelectorAll('.pos-tag').forEach(x => x.remove());
  t.className = 'pos-tag'; t.innerHTML = `${POS_NAME[from]} <b>→</b> ${POS_NAME[to]}`;
  st.appendChild(t);
  t.style.top = (u.top + u.height / 2 - s.top - t.offsetHeight / 2 + (low ? 0 : 6)) + 'px';
  st.classList.add('pos-on'); clearTimeout(posTag.t);
  posTag.t = setTimeout(() => st.classList.remove('pos-on'), 1600); setTimeout(() => t.remove(), 1600);
  tone(1175, 0.06, 'sine', 0.07, 0.12); tone(1568, 0.09, 'sine', 0.06, 0.18);
}
function nope(c, msg) {
  tone(220, 0.09, 'square', 0.06); tone(150, 0.16, 'square', 0.06, 0.07); buzz(40); toast(msg); eyeReact('wide', 650);
  const el = c === -1 ? document.querySelector('[data-pin]') : document.querySelector(`[data-i="${c}"]`);
  if (el) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); clearTimeout(el._nt); el._nt = setTimeout(() => el.classList.remove('nope'), 650); }
}
function undo() {
  if (busy || !round.chain.length) return;
  if (tutBlocked('other')) return;
  const c = round.chain.pop(); if (c >= 0 && round.hand[c].gem === 'opal') round.hand[c].as = null;
  { const t = chainTiles(), e = t.length > 1 ? wordFor(t.map(x => x.text)) : null; round.hl = null; round.msg = e ? wordWarn(e) : ''; }
  tone(360, 0.08); bounce($('btnUndo'), 'swoosh'); renderPlay();
}
function discard() {
  if (busy) return;
  if (tutBlocked('other')) return;
  if (!round.dmode) {
    if (round.discards <= 0) { toast('No discards left'); return; }
    round.dmode = true; round.dsel = []; clearChain(); round.hl = null;
    document.querySelectorAll('.affix-btn').forEach(b => { b.classList.add('jig'); setTimeout(() => b.classList.remove('jig'), 520); });
    round.msg = 'Tap the tiles to swap, then press <b>Swap</b>.';
    tone(300, 0.08); renderPlay(); return;
  }
  if (!round.dsel.length) { round.dmode = false; round.msg = ''; renderPlay(); return; }
  round.discards--;
  const idxs = round.dsel.slice();
  round.dsel = []; round.dmode = false; round.msg = '';
  tone(220, 0.12); bounce($('btnDiscard'), 'gulp');
  const go = () => { refill(idxs); renderPlay(); };
  if (still) { go(); return; }
  busy = true;
  idxs.forEach((i, k) => { const b = document.querySelector(`[data-i="${i}"]`); if (b) { b.style.animationDelay = k * 35 + 'ms'; b.classList.remove('dsel'); b.classList.add('drop-out'); } });
  setTimeout(() => { busy = false; go(); }, 320 + idxs.length * 35);
}
function hint() {
  if (busy) return;
  if (tutBlocked('other')) return;
  if (round.hints <= 0) { toast('No hints left this level'); return; }
  const all = findWords(false), good = all.filter(x => !bossZero(x.entry)), f = good.length ? good : all;
  if (!f.length) { toast('No more words to find here'); return; }
  const unseen = f.filter(x => !wordbook.has(x.entry.word));
  const h = pick(unseen.length ? unseen : f), seq = pathSeq(h.entry, fam() ? round.fixed : null);
  round.hints--; clearChain(); round.dmode = false;
  round.hl = h.idxs.slice(); if (h.usesPin && !fam()) round.hl.push(-1);
  round.msg = `<b>Hint:</b> a word that means “${esc(defOf(h.entry))}”${thOf(h.entry) ? ` (${esc(thOf(h.entry))})` : ''}.${seq && !fam() ? ` Start with <b>${esc(seq[0])}</b>.` : ''}`;
  tone(700, 0.09); bounce($('btnHint'), 'lit'); renderPlay();
}

/* ---------- PLAY: stems bounce Prefix → Root → Suffix → Suffix, jokers pulse, total rolls up ---------- */
let fireVal = 0;
// fire runs 0 to 1.2: 1 fills the box with flames, more than 1 (a play past the goal) licks over the top
function setFire(v) {
  fireVal = Math.max(0, Math.min(1.2, v));
  const f = fireVal.toFixed(2), boxes = [$('chipsBox'), $('multBox')];
  if (f === setFire.f) return;
  setFire.f = f;
  boxes.forEach(b => { b.style.setProperty('--fire', f); b.style.setProperty('--fh', fireVal ? (0.3 + 0.7 * fireVal).toFixed(2) : '0'); });
  $('progWrap').classList.toggle('hot', fireVal >= 0.35);
  // the flicker runs only while the boxes are lit; it stops once the glow has faded out
  clearTimeout(setFire.t);
  if (fireVal > 0) boxes.forEach(b => b.classList.add('lit'));
  else setFire.t = setTimeout(() => boxes.forEach(b => b.classList.remove('lit')), 800);
}
// crisp sparks around Chips and Mult, only on a big hit
function spawnEmbers(n = 1) {
  if (still) return;
  const targets = [$('chipsBox'), $('multBox')];
  for (let i = 0; i < n; i++) {
    const t = pick(targets), blue = t.id === 'chipsBox', e = document.createElement('div');
    e.className = 'box-ember';
    const side = Math.random();
    if (side < 0.6) { e.style.left = (8 + Math.random() * 84) + '%'; e.style.top = '-2px'; }
    else if (side < 0.8) { e.style.left = '-3px'; e.style.top = (15 + Math.random() * 70) + '%'; }
    else { e.style.right = '-3px'; e.style.top = (15 + Math.random() * 70) + '%'; }
    e.style.background = blue ? '#BFE3FF' : '#FFD9A0';
    e.style.setProperty('--ex', ((Math.random() - 0.5) * 20).toFixed(0) + 'px');
    const d = Math.max(0.75, 1.35 - fireVal * 0.45);
    e.style.setProperty('--ed', d.toFixed(2) + 's');
    t.appendChild(e); setTimeout(() => e.remove(), d * 1000 + 80);
  }
}
function bounce(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
// the score bar is a fuse: the spark rides the end of the fill while the level is under way
function fuseAt(p) {
  const pw = $('progWrap'); pw.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
  pw.classList.toggle('burning', p > 0 && p < 1);
}
// the coin spins and pops a +$ when money comes in during play
function coinTick(m) {
  const el = $('playCoins'), was = el._m;
  el.textContent = m; el._m = m;
  if (still || was == null || m <= was) return;
  bounce(document.querySelector('#playCoinPill .coin-dot'), 'spin');
  const f = document.createElement('i'); f.className = 'coin-plus'; f.textContent = '+$' + (m - was);
  $('playCoinPill').appendChild(f); setTimeout(() => f.remove(), 950);
}
// NEW stamp beside the word, and its meaning flips up
function newStamp(n) {
  const wt = $('wordTitle'); if (!wt.dataset.w) return;
  wt.querySelectorAll('.new-stamp').forEach(e => e.remove());
  wt.insertAdjacentHTML('beforeend', `<i class="new-stamp" aria-hidden="true"><b>NEW${n > 1 ? ' ×' + n : ''}</b></i>`);
  const wm = $('wordMean'); wm.classList.add('is-new'); bounce(wm, 'flip');
  tone(1318, 0.08, 'triangle', 0.09); tone(1760, 0.12, 'triangle', 0.08, 0.07); buzz(12);
}
// the new word, as a little card, flies into the coin counter with the $ it earned
function cardTo(from, to, word, cash, landed) {
  if (!from || !to || !from.animate) return;
  const app = document.querySelector('.app'), o = app.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), c = document.createElement('div');
  c.className = 'new-card'; c.innerHTML = `<small>New word</small><b>${esc(word)}</b>${cash ? `<i>+$${cash}</i>` : ''}`;
  app.appendChild(c);
  const x0 = a.left - o.left + a.width / 2, y0 = a.top - o.top + a.height / 2, x1 = b.left - o.left + b.width / 2, y1 = b.top - o.top + b.height / 2;
  const at = (x, y, s, r) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s}) rotate(${r}deg)`;
  c.animate([
    { transform: at(x0, y0, 0.6, -6), opacity: 0 },
    { transform: at(x0, y0 - 6, 1.05, -3), opacity: 1, offset: 0.22 },
    { transform: at(x0, y0 - 6, 1, -3), opacity: 1, offset: 0.55 },
    { transform: at(x1, y1, 0.25, 8), opacity: 0.3 }
  ], { duration: 1150, easing: 'cubic-bezier(.5, 0, .5, 1)', fill: 'both' }).onfinish = () => { c.remove(); if (landed) landed(); else bounce(to, 'bump'); tone(1568, 0.06, 'sine', 0.07); };
}
// a book with eyes pops up by the score, opens for the new word's card, snaps shut, shows the Collection count and leaves
function bookPop(count) {
  const b = document.createElement('div');
  b.className = 'pop-book'; b.innerHTML = BOOK + `<em>${count.toLocaleString()} words</em>`;
  $('scoreStage').appendChild(b);
  setTimeout(() => b.classList.add('open'), 260);
  b._land = () => {
    b.classList.remove('open'); b.classList.add('got'); tone(523, 0.06, 'square', 0.04); buzz(8);
    setTimeout(() => b.classList.add('out'), 1000); setTimeout(() => b.remove(), 1400);
  };
  setTimeout(() => b.remove(), 4000);
  return b;
}
// after a few idle seconds, the tiles that would make a real word next breathe softly
let breathT = 0;
function breathSoon() {
  clearTimeout(breathT);
  document.querySelectorAll('.board-cols .breathe').forEach(b => b.classList.remove('breathe'));
  if (still || busy || !round || round.dmode || tut) return;
  breathT = setTimeout(() => {
    if (busy || !round || round.dmode || !$('screen-play').classList.contains('active') || document.querySelector('#modalBg.open')) return;
    const cur = chainTiles(); if (cur.length >= MAXTILES) return;
    const starts = cur.length ? null : new Set(findWords(false).flatMap(f => f.entry.parts));
    const fits = text => cur.length ? !!wordFor([...cur.map(t => t.text), text]) : typeOf(text) === 'R' && starts.has(text);
    let k = 0;
    document.querySelectorAll('.board-cols [data-i], .board-cols [data-pin]').forEach(b => {
      const i = b.hasAttribute('data-pin') ? -1 : +b.dataset.i;
      if (round.chain.includes(i)) return;
      const text = i === -1 ? round.fixed : round.hand[i] && tt(round.hand[i]);
      if (text && fits(text)) { b.style.setProperty('--bd', (k++ * 0.18).toFixed(2) + 's'); b.classList.add('breathe'); }
    });
  }, 5000);
}
function floater(host, text, cls) {
  return; // no pop-up boxes for chips / mult; the numbers themselves pop
  const st = $('scoreStage'), r = host.getBoundingClientRect(), s = st.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'float-tag ' + (cls || ''); f.textContent = text;
  f.style.left = (r.left - s.left + r.width / 2) + 'px'; f.style.top = (r.top - s.top - 6) + 'px';
  st.appendChild(f); setTimeout(() => f.remove(), 950);
}

async function play(force) {
  if (busy || round.dmode) return;
  if (tutBlocked('play')) return;
  const tiles = chainTiles();
  if (!tiles.length) { toast('Tap a root to start'); return; }
  if (bossIs('again')) { const e = wordFor(tiles.map(t => t.text)); if (e && round.old.includes(e.word)) { tone(220, 0.09, 'square', 0.06); buzz(40); toast('Already played this run. Try another word'); return; } }
  if (tiles.length === 1 && !force && !run.tutorial) {
    modal('Play the root alone?', `<p class="center">${esc(tiles[0].text)} on its own scores very little. Add a prefix or suffix first to grow it.</p>`, [
      { label: 'Keep building', cls: 'btn-blue' },
      { label: 'Play it anyway', cls: 'btn-ghost', fn: () => { closeModal(); play(true).catch(err => { console.error(err); busy = false; renderPlay(); }); } }
    ]);
    return;
  }
  const res = scoreChain(tiles), last = res.rungs[res.rungs.length - 1];
  busy = true; skip = false; round.hl = null; round.msg = '';
  renderPlay();
  settleTitle();
  // word lift: the word rises a little and glows warm while its part of speech lights up, then both settle
  const wt = $('wordTitle'); wt.classList.remove('wave', 'ripple'); bounce(wt, 'lift'); bounce($('wordMean'), 'lift'); eyeReact('happy', 1400);
  setTimeout(() => bounce(wt, 'ripple'), 360);
  setTimeout(() => { wt.classList.remove('lift'); $('wordMean').classList.remove('lift'); }, 950);
  // words never found before in the Collection get a NEW stamp, and the meaning flips up
  const newW = [...new Set(res.rungs.filter(r => r.fresh && !r.entry.root && !wordbook.has(r.entry.word)).map(r => r.entry.word))];
  if (newW.length && !still) setTimeout(() => newStamp(newW.length), 380);
  const wait = ms => sleep(skip ? 15 : ms);
  // Family collection: a family is complete when every word with that root was found this run
  const freshW = res.rungs.filter(r => r.fresh && !r.entry.root).map(r => r.entry.word);
  const foundNow = new Set([...run.found, ...freshW]), famHits = [];
  new Set(freshW.flatMap(w => BY_WORD.get(w).parts.filter(p => typeOf(p) === 'R'))).forEach(rt => {
    if (!run.famDone.includes(rt) && ACT.fam[rt].every(w => foundNow.has(w))) famHits.push(rt);
  });
  const famPts = famHits.reduce((s, rt) => s + 40 * ACT.fam[rt].length, 0);
  // hot streak: this play against the last one, both before any heat
  const base = res.total + famPts, heated = heatOn() && run.lastBase != null && base > run.lastBase;
  const heat = heated ? Math.min(HEAT_MAX, (run.heat || 0) + 1) : 0, heatX = 1 + HEAT_STEP * heat;
  const fromScore = round.score, toScore = fromScore + Math.round(base * heatX);
  // the fire climbs with the count: part by part to 60% of its height, then with the score bar to a height set by
  // how big this play is against the goal; it goes out when the play is booked
  const fireTo = Math.min(1.2, 0.3 + 0.9 * Math.min(1, (toScore - fromScore) / round.target));
  const cv = $('chipsVal'), mv = $('multVal');
  let ch = last.fresh ? last.steps[0].chips : 0, mu = last.fresh ? last.steps[0].mult : 0;
  cv.textContent = ch; mv.textContent = fmtMult(mu);

  // 1. each part of the word, in reading order
  const slots = [...document.querySelectorAll('#slotsRow [data-tid]')];
  for (let i = 0; i < slots.length; i++) {
    const el = slots[i];
    bounce(el, 'count-bounce');
    const add = last.fresh && !last.zero ? tileChips(el.dataset.text) : 0;
    ch += add; cv.textContent = ch; bounce($('chipsBox'), 'bump');
    floater(el, add ? `+${add}` : '0', 'c');
    tone(460 + i * 95, 0.09, 'triangle', 0.12); buzz(8);
    setFire(fireTo * 0.6 * (i + 1) / slots.length);
    await wait(270);
  }
  // 2. jokers and bonuses that fired
  const extra = last.steps.filter(s => s.k === 'joker' || s.k === 'bonus');
  for (let i = 0; i < extra.length; i++) {
    const s = extra[i];
    ch = s.chips; mu = s.mult; cv.textContent = ch; mv.textContent = fmtMult(mu);
    const label = s.add.xmult ? `×${s.add.xmult} Boost` : [s.add.chips ? `+${s.add.chips}` : '', s.add.mult ? `+${s.add.mult} Boost` : ''].filter(Boolean).join(' ');
    if (s.k === 'joker') {
      const jk = $('playJokers').children[s.ji];
      if (jk) { bounce(jk, 'pulse'); floater2(jk, label); }
    } else floater($('multBox'), label, 'm');
    bounce(s.add.chips && !s.add.mult ? $('chipsBox') : $('multBox'), 'bump');
    tone(740 + i * 85, 0.1, 'sine', 0.11);
    await wait(190);
  }
  // 2b. hot streak: the Boost heats up
  if (heat) {
    mv.textContent = fmtMult(mu * heatX); bounce($('multBox'), 'bump');
    tone(880, 0.08, 'sawtooth', 0.05); tone(1320, 0.14, 'triangle', 0.08, 0.06); buzz(15);
    if (heat === 1 && !store.get('heatSeen', false)) { store.set('heatSeen', true); toast('Hot streak! Beat this score next play to heat up more'); }
    await wait(250);
  }
  // 3. the big reveal: Points and Boost slide together, the total rolls up big in the middle, then flies to the score bar
  await wait(100);
  const total = toScore - fromScore, ratio = total / round.target, beat = fromScore < round.target && toScore >= round.target;
  const grade = ratio >= 1 ? ['LEGENDARY!', 'g4'] : ratio >= 0.6 ? ['AMAZING!', 'g3'] : ratio >= 0.35 ? ['GREAT!', 'g2'] : ratio >= 0.15 ? ['NICE!', 'g1'] : null;
  const nWords = res.rungs.filter(r => r.fresh && r.score > 0).length;
  const st = $('scoreStage'), cmr = st.querySelector('.cm-row'), rv = document.createElement('div');
  const tier = grade ? +grade[1].slice(1) : 0;
  rv.className = 'reveal t' + tier;
  rv.innerHTML = `<b>0</b><span class="rv-sub">${nWords > 1 ? `${nWords} words scored` : 'points'}</span>`;
  // Points and Boost stay on screen; the total takes the space under them
  const rvTop = cmr.offsetTop + cmr.offsetHeight + 4;
  rv.style.top = rvTop + 'px'; rv.style.height = Math.max(0, st.clientHeight - rvTop - 4) + 'px';
  rv.style.setProperty('--room', Math.max(0, st.clientHeight - rvTop - 4) + 'px');
  st.classList.add('merging');
  setTimeout(() => { tone(180, 0.16, 'square', 0.06); buzz(25); }, skip ? 0 : 160);
  await wait(160);
  st.appendChild(rv);
  tone(330, 0.12, 'triangle', 0.1); tone(220, 0.16, 'sine', 0.12, 0.04);
  await wait(180);
  const nb = rv.querySelector('b'), N = 24;
  let tk = 0;
  // bigger totals roll longer, and a LEGENDARY one crawls over its last digits
  const cEx = tier === 4 ? 3.6 : 2.2;
  await tween([340, 400, 460, 540, 760][tier], p => {
    nb.textContent = Math.round(total * (1 - Math.pow(1 - p, cEx))).toLocaleString();
    const k = Math.floor(p * N / 2) * 2;
    if (k > tk) { tk = k; tone(360 + k * 34, 0.05, 'triangle', 0.07); }
  });
  rv.classList.add('land'); buzz([10, 15, 25, 40, 60][tier]);
  // rising melody: each play this level adds the next note of a short tune, and the play that reaches the goal resolves it
  const phrase = MELODY.slice(0, Math.min((round.trail || []).length, MELODY.length - 1) + 1);
  phrase.forEach((f, i) => tone(f, i === phrase.length - 1 ? 0.32 : 0.12, 'triangle', 0.1, i * 0.07));
  if (beat) { const t = phrase.length * 0.07 + 0.06; [523, 1047, 1319, 1568].forEach(f => tone(f, 0.5, 'sine', 0.07, t)); buzz(60); }
  // the final total holds only a moment (0.2 s) before it flies to the score bar
  await wait(200);
  const pw = $('progWrap').getBoundingClientRect(), br = nb.getBoundingClientRect();
  nb.style.setProperty('--fx', (pw.left + pw.width / 2 - br.left - br.width / 2) + 'px');
  nb.style.setProperty('--fy', (pw.top + pw.height / 2 - br.top - br.height / 2) + 'px');
  rv.classList.add('fly');
  await wait(240);
  setTimeout(() => { rv.remove(); st.classList.remove('merging'); }, 450);
  // a finished family gets its medal on the level summary, not a pop-up over the board
  if (famHits.length) { round.famWon = (round.famWon || []).concat(famHits); [523, 784, 1047].forEach((f, i) => tone(f, 0.2, 'sine', 0.1, 0.3 + i * 0.1)); }

  if (newW.length && !still) { const bk = bookPop(wordbook.size + newW.length); cardTo($('wordTitle'), bk, newW[newW.length - 1], 0, bk._land); }
  const steps = 28, pf = $('progFill');
  let pk = 0, pv = -1;
  // bar glow: the stretch of bar this play adds glows while it fills, then fades into the fill
  const a0 = Math.min(1, fromScore / round.target), gl = document.createElement('i');
  gl.className = 'prog-gain'; gl.style.setProperty('--a0', a0); gl.style.setProperty('--da', 0);
  if (toScore > fromScore && a0 < 1) $('progWrap').appendChild(gl);
  pf.style.transition = 'none';
  await tween(700, p => {
    const e = 1 - Math.pow(1 - p, 3), x = fromScore + (toScore - fromScore) * e, v = Math.round(x);
    if (v !== pv) { pv = v; $('progTxt').innerHTML = scoreHTML(v, round.target); }
    pf.style.width = Math.min(100, x / round.target * 100) + '%'; fuseAt(x / round.target);
    gl.style.setProperty('--da', Math.max(0, Math.min(1, x / round.target) - a0).toFixed(4));
    setFire(Math.max(fireVal, fireTo * (0.6 + 0.4 * e)));
    const k = Math.floor(p * steps / 3) * 3;
    if (k > pk && k < steps) { pk = k; tone(600 + k * 14, 0.04, 'sine', 0.05); }
  });
  pf.style.transition = '';
  gl.classList.add('fade'); setTimeout(() => gl.remove(), 1000);
  tone(1046, 0.12, 'triangle', 0.1); buzz(20);

  // 4. book it
  round.score = toScore; round.plays--;
  round.trail = (round.trail || []).concat(last.entry.word);
  // growing power-ups count this play's word (only the ones you own)
  if (last.fresh && !last.zero) {
    const gain = { nouncol: last.entry.pos === 'n' ? 1 : 0, prepile: last.tiles.filter(t => typeOf(t.text) === 'P').length, longhaul: last.tiles.length >= 4 ? 1 : 0 };
    run.jg = run.jg || {};
    Object.keys(gain).forEach(id => { if (!gain[id] || !run.jokers.includes(id)) return; run.jg[id] = (run.jg[id] || 0) + gain[id];
      const el = $('playJokers').children[run.jokers.indexOf(id)]; if (el) setTimeout(() => { bounce(el, 'pulse'); tone(1175, 0.06, 'sine', 0.06); }, 300); });
  }
  if (!(round.score >= round.target && !run.daily)) trailFly(last.entry.word, newW.length > 0);
  if (heatOn()) { run.lastBase = base; run.heat = heat; }
  round.best = Math.max(round.best || 0, toScore - fromScore);
  let gained = 0;
  const back = [];
  res.rungs.forEach(r => {
    round.played.add(r.entry.word);
    if (!r.fresh || r.entry.root) return;
    if (heatOn() && isDue(r.entry.word)) back.push(r.entry.word);
    if (!run.tutorial) { lastMade[r.entry.word] = ++wordClock; missed = missed.filter(w => w !== r.entry.word); }
    run.wordsThisRun.push(r.entry.word);
    run.catUse = run.catUse || {}; run.catUse[r.cat] = (run.catUse[r.cat] || 0) + 1;
    round.levelWords.push(r.entry.word);
    addXP(3 + 2 * r.entry.parts.length);
    if (!wordbook.has(r.entry.word)) {
      const before = wordbook.size;
      wordbook.add(r.entry.word); round.newWords.push(r.entry.word); run.money += hasJoker('goldmine') ? 3 : 1; gained++; addXP(5);
      if (Math.floor(wordbook.size / 25) > Math.floor(before / 25)) { addXP(40); setTimeout(() => toast(wordbook.size === 100 ? 'Collection 100 words! Gold tiles unlocked' : `Collection ${wordbook.size} words! Every run now starts with +$${startBonus()}`), 1200); }
      const famsCol = store.get('famsCol', []);
      r.entry.parts.filter(p => typeOf(p) === 'R' && FAM[p] && FAM[p].length >= 3 && !famsCol.includes(p) && FAM[p].every(w => wordbook.has(w))).forEach(p => {
        famsCol.push(p); store.set('famsCol', famsCol); addXP(50); setTimeout(() => toast(`${p} family complete in your Collection! +50 XP`), 1600);
      });
    }
  });
  store.set('wordclock', wordClock); store.set('lastmade', lastMade); store.set('missed', missed);
  if (back.length) { run.money += back.length; addXP(10 * back.length); bounce($('playCoinPill'), 'bump'); setTimeout(() => toast(`Review bonus: ${back.slice(-2).join(', ')} +$${back.length}`), 700); }
  freshW.forEach(w => { if (!run.found.includes(w)) run.found.push(w); });
  let famCash = 0;
  famHits.forEach(rt => { run.famDone.push(rt); famCash += Math.min(8, ACT.fam[rt].length); });
  const ambers = tiles.filter(t => t.gem === 'amber').length;
  run.money += famCash + 2 * ambers;
  if (famCash || ambers) { bounce($('playCoinPill'), 'bump'); tone(1175, 0.1, 'sine', 0.1, 0.15); }
  // suffix streak: continues if this word shares a suffix with the last one
  const finalSufs = last.tiles.filter(t => typeOf(t.text) === 'S').map(t => t.text);
  if (bossIs('once')) last.tiles.forEach(t => { if (typeOf(t.text) !== 'R' && !round.usedAff.includes(t.text)) round.usedAff.push(t.text); });
  if (bossIs('toll')) {
    const k = res.rungs.filter(r => r.fresh && !r.entry.root && r.entry.pos === round.boss.pos).length, fee = Math.min(run.money, 2 * k);
    if (fee) { run.money -= fee; bounce($('playCoinPill'), 'bump'); tone(330, 0.12, 'square', 0.05, 0.1); tone(247, 0.16, 'square', 0.05, 0.2); toast(`Boss tax: −$${fee}`); }
  }
  if (bossIs('inflate') && round.score < round.target && round.plays > 0) { round.target = Math.round(round.target * 1.1 / 10) * 10; toast(`The goal grew to ${round.target.toLocaleString()}`); tone(392, 0.1, 'sawtooth', 0.05, 0.1); tone(523, 0.14, 'sawtooth', 0.05, 0.2); }
  round.streak = finalSufs.some(x => round.lastSufs.includes(x)) ? round.streak + 1 : 0;
  round.lastSufs = bossIs('once') ? [] : finalSufs; // no streak glow on tiles this boss has used up
  // collection stats: times each word was scored, times each prefix/suffix was played
  res.rungs.forEach(r => { if (r.fresh && !r.entry.root) playCount[r.entry.word] = (playCount[r.entry.word] || 0) + 1; });
  last.tiles.forEach(t => { if (typeOf(t.text) !== 'R') affixCount[t.text] = (affixCount[t.text] || 0) + 1; });
  store.set('playcount', playCount); store.set('affixcount', affixCount);
  if (gained) { store.set('wordbook', [...wordbook]); bounce($('playCoinPill'), 'bump'); tone(988, 0.08, 'sine', 0.1, 0.1); }
  round.msg = '';
  // Crystal tiles come back to the hand unless they shatter
  let shattered = 0, kept = 0;
  const used = round.chain.filter(c => {
    if (c < 0) return false;
    if (round.hand[c].gem !== 'crystal') return true;
    if (Math.random() < 0.25) { shattered++; return true; }
    kept++; return false;
  });
  round.chain = [];
  if (shattered) setTimeout(() => { toast('Crystal shattered!'); tone(1568, 0.08, 'square', 0.05); tone(1245, 0.12, 'square', 0.05, 0.06); }, 300);
  else if (kept) setTimeout(() => toast('Crystal returns to your hand'), 300);
  refill(used);
  // goal reached: once the bar is full, straight into the level summary
  if (!run.daily && round.score >= round.target) { hideSheet(); busy = false; setFire(0); round.lastGain = toScore - fromScore; winRound(); return; }
  await sleep(skip ? 60 : 380);
  hideSheet();
  busy = false; setFire(0);
  renderPlay();
  if (run.daily) { if (round.score >= round.target || round.plays <= 0 || !findWords(false).length) { await sleep(420); return dailyEnd(); } return; }
  if (round.score >= round.target) { await sleep(420); return winRound(); }
  if (round.plays <= 0 || !findWords(false).length) return loseRun();
}
function floater2(el, text) { // joker labels float above the joker row
  return;
  const app = document.querySelector('.app').getBoundingClientRect(), r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'float-tag m'; f.textContent = text;
  f.style.left = (r.left - app.left + r.width / 2) + 'px'; f.style.top = (r.top - app.top - 4) + 'px';
  document.querySelector('.app').appendChild(f); setTimeout(() => f.remove(), 950);
}

/* ---------- tutorial: one scripted Word Family level with coach bubbles ---------- */
let tut = null;
const curWord = () => { const t = chainTiles(), e = t.length ? wordFor(t.map(x => x.text)) : null; return e ? e.word : ''; };
const tileSel = text => { const i = round.hand.findIndex(t => t.text === text); return i >= 0 ? `[data-i="${i}"]` : null; };
const TUT = [
  { t: 'Welcome to Morpho! This is your <b>root word</b>. Every word you build grows from it.', at: '.family-box', next: true },
  { t: 'Tap <b>-ful</b> to grow <b>help</b> into <b>helpful</b>.', at: () => tileSel('ful'), only: 'ful', top: true, done: () => curWord() === 'helpful' },
  { t: 'Now tap <b>un-</b> to make <b>unhelpful</b>. Every step must be a real word.', at: () => tileSel('un'), only: 'un', top: true, done: () => curWord() === 'unhelpful' },
  { t: 'Every word on the way scores: help › helpful › unhelpful. Each is worth <b class="b">Points</b> × <b class="r">Boost</b>.', at: '.cm-row', next: true },
  { t: 'Press <b>PLAY</b> to score the whole chain.', at: '#btnBank', only: 'play', done: () => round.plays < 3 && !busy },
  { t: 'Your points fill this bar. Reach the goal before you run out of plays.', at: '#progWrap', next: true },
  { t: '<b>Undo</b> takes back a tile. <b>Discard</b> swaps tiles you don\'t want. <b>Hint</b> shows a word you can make.', at: '.bottom-bar', next: true },
  { t: 'Your turn: build any word from <b>help</b>, then press PLAY to clear the level.', at: '.board-cols', free: true, top: true }
];
function startTutorial() {
  closeModal(); useRound(0);
  run = { v: 2, tutorial: true, level: 1, money: 4, jokers: [], lv: {}, wordsThisRun: [], recent: ['help'], found: [], famDone: [], enchants: [], won: false };
  round = { n: 1, boss: null, kind: 'root', fixed: 'help', target: 250, score: 0, plays: 3, discards: 1, hints: 1, hand: [], slotType: ['P', 'P', 'P', 'S', 'S', 'S'], chain: [], dmode: false, dsel: [], hl: null, msg: '', pinTile: { id: 0, text: 'help', hi: -1 }, played: new Set(), focus: null, newWords: [], levelWords: [], streak: 0, lastSufs: [], t0: Date.now() };
  ['un', 're', 'over', 'ful', 'less', 'er'].forEach(t => round.hand.push(mkTile(t)));
  tut = { step: 0 };
  goTo('play');
}
function tutBlocked(kind, text) {
  if (!tut) return false;
  const st = TUT[tut.step];
  if (st.free) return false;
  if (st.next) { toast('Tap Next to continue'); return true; }
  if (st.only === 'play') { if (kind !== 'play') { toast('Press PLAY'); return true; } return false; }
  if (st.only && (kind !== 'tile' || text !== st.only)) { toast(`Tap ${affixForm(st.only)}`); return true; }
  return false;
}
function tutApply() {
  const box = $('coach');
  document.querySelectorAll('.coach-focus').forEach(x => x.classList.remove('coach-focus'));
  if (!tut || !$('screen-play').classList.contains('active')) { box.classList.remove('on'); return; }
  let st = TUT[tut.step];
  while (st.done && st.done() && tut.step < TUT.length - 1) st = TUT[++tut.step];
  const sel = typeof st.at === 'function' ? st.at() : st.at, el = sel && document.querySelector(sel);
  if (el) el.classList.add('coach-focus');
  box.innerHTML = `<div class="cstep">Tutorial ${tut.step + 1} of ${TUT.length}</div><div class="ctext">${st.t}</div><div class="cbtns">${st.next ? '<button class="btn btn-blue cnext" data-tutnext>Next</button>' : ''}<button class="cskip" data-tutskip>Skip tutorial</button></div>`;
  box.classList.add('on');
  const app = document.querySelector('.app').getBoundingClientRect(), r = el ? el.getBoundingClientRect() : null;
  box.style.top = box.style.bottom = '';
  if (st.top) box.style.top = '8px';
  else if (r && r.top + r.height / 2 - app.top > app.height / 2) box.style.bottom = (app.bottom - r.top + 12) + 'px';
  else box.style.top = ((r ? r.bottom : app.top + 80) - app.top + 12) + 'px';
}
function finishTutorial() {
  tut = null; run = null; round = null; tutApply(); store.set('tutDone', true);
  modal('Tutorial complete!', `<p>That's the core: grow a root one part at a time, and every real word on the way scores.</p>
    <p>In a real run you also get:</p>
    <p>• <b>Shop</b> between levels: Power-ups, Study cards and Enchants<br>• <b>Stages</b>: Word Family, Affix Bonus, then a Boss<br>• <b>Suffix streaks</b>: reuse your last word's suffix for +Boost<br>• <b>Gems</b>: Amber, Opal and Crystal tiles</p>`,
    [{ label: 'Start a real run', cls: 'btn-blue', fn: () => { closeModal(); startRun(); } }, { label: 'Menu', cls: 'btn-ghost', fn: () => { closeModal(); goTo('title'); } }], true);
}

/* ---------- level clear / lose ---------- */
// wait: ms to hold the summary's own animations while a transition is still uncovering it
function winRound(wait = 0) {
  logLevel('win');
  setTimeout(() => confetti(70), wait); hideSheet();
  $('clrMascot').innerHTML = ''; $('clrMascot').hidden = true;
  if (round.boss) flash();
  $('clrStars').innerHTML = ''; $('clrStars').hidden = true;
  bounce($('clrHdr'), 'go');
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.13, i * 0.08));
  if (!run.tutorial && !bossIs('oneshot') && !bossIs('cut')) run.peaks = [...(run.peaks || []), round.best || 0].slice(-3);
  run.total = (run.total || 0) + round.score;
  const lines = []; let total = 0;
  const add = (label, v) => { lines.push([label, v]); total += v; };
  add(`${POS_NAME3[posOf(run.level)]} cleared`, 3 + (round.boss ? 2 : 0));
  if (round.plays > 0) add(`${round.plays} unused play${round.plays > 1 ? 's' : ''}`, round.plays);
  const interest = Math.min(5, Math.floor(run.money / 5));
  if (interest) add('Interest ($1 per $5 saved)', interest);
  if (hasJoker('economist')) add('Economist', 3);
  run.money += total;
  const xpFrom = xp - (round.xp || 0);
  if (!run.tutorial) addXP(round.boss ? 40 : 20);
  if (!run.tutorial && run.level > best.level) { best.level = run.level; store.set('best', best); }
  if (!run.tutorial) noteRoundBest();
  const won = !run.tutorial && run.level === WIN_ANTE * 3 && !run.won;
  if (won) { run.won = true; setTimeout(() => confetti(90), 700); }
  $('clrHdr').textContent = won ? 'Final boss down!' : round.boss ? `Stage ${anteOf(run.level)} cleared!` : `Level ${posOf(run.level) + 1} clear!`;
  $('clrWhere').textContent = run.tutorial ? '' : `${roundName()} · Stage ${anteOf(run.level)}`;
  $('btnGoShop').textContent = run.tutorial ? 'Finish tutorial' : tqOn() ? 'Answer for $' + QUIZ_PAY : round.boss ? 'Claim boss reward' : 'Go to Shop';
  $('clrRows').innerHTML = lines.map(l => `<div class="pay-row wait" data-l="${esc(l[0])}" data-a="+$${l[1]}"><span></span><span class="amt"></span></div>`).join('')
    + `<div class="pay-row total wait" data-l="You now have"><span></span><span class="amt" id="clrTotal">$${run.money - total}</span></div>`;
  const shown = [...new Set(round.newWords.length ? round.newWords : round.levelWords)].slice(-5);
  const roots = levelRoots();
  winRound.roots = roots;
  if (roots.length) showFamily(roots[0], roots, 1.2 + wait / 1000);
  else {
    $('clrNwHdr').textContent = round.newWords.length ? 'New words' : 'Words this level';
    $('clrNwHdr').hidden = !shown.length;
    $('clrWords').innerHTML = shown.map(w => { const e = BY_WORD.get(w); return `<div class="nw-row"><div class="nw-name">${esc(w)}<small>${POS_NAME[e.pos]}</small></div><div class="nw-chips">${chips(e)}</div></div>`; }).join('');
  }
  // the summary opens with the score just made on top; after a transition (wait) it arrives already in place
  $('screen-clear').classList.toggle('instant', wait > 0);
  $('clrPlay').hidden = !round.lastGain; $('clrPlay').textContent = '+' + (round.lastGain || 0).toLocaleString() + ' points';
  goTo('clear');
  setTimeout(() => $('screen-clear').classList.remove('instant'), 700);
  // the XP strip is in place from the first frame, so the centred card never jumps when it appears
  if (run.tutorial) $('clrXp').hidden = true; else if (wait) setTimeout(() => xpStrip('clrXp', xpFrom), wait); else xpStrip('clrXp', xpFrom);
  setTimeout(drawTree, 50); setTimeout(drawTree, 700);
  setTimeout(() => payout(run.money - total, run.money), wait);
  const tiers = document.querySelectorAll('#clrWords .tier').length;
  bookWords((roots.length ? (1.2 + tiers * 0.45 + 0.3) * 1000 : 1400) + wait);
}
// after the tree has grown, each new word flies into the Wordbook counter
async function bookWords(ms) {
  const pill = $('clrBook'), words = round.newWords.slice(), n = words.length;
  pill.hidden = !n; if (!n) return;
  $('clrBookN').textContent = '+' + (still ? n : 0);
  if (still) return;
  await sleep(ms);
  for (let k = 0; k < n; k++) {
    if (!$('screen-clear').classList.contains('active')) return;
    const src = document.querySelector(`#clrWords [data-w="${CSS.escape(words[k])}"]`) || $('clrNwHdr');
    flyWord(src, pill, words[k]);
    await sleep(430);
    $('clrBookN').textContent = '+' + (k + 1); bounce(pill, 'land'); bounce(pill, 'flap');
    tone(1047 + k * 90, 0.08, 'sine', 0.1); buzz(6);
    await sleep(120);
  }
}
function flyWord(fromEl, toEl, w) {
  const app = document.querySelector('.app'), o = app.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), f = document.createElement('div');
  const x = a.left - o.left + a.width / 2, y = a.top - o.top + a.height / 2;
  f.className = 'fly-word'; f.textContent = w;
  f.style.left = x + 'px'; f.style.top = y + 'px';
  f.style.setProperty('--dx', (b.left - o.left + b.width / 2 - x) + 'px'); f.style.setProperty('--dy', (b.top - o.top + b.height / 2 - y) + 'px');
  app.appendChild(f); setTimeout(() => f.remove(), 460);
}
// Each payout line bounces in and sends a coin to the total, then the total counts up and lights up in green neon
// typewriter: letters appear one by one behind a blinking caret, with a soft key click
async function typeInto(el, text, ms) {
  if (still) { el.textContent = text; return; }
  for (let i = 1; i <= text.length; i++) {
    el.innerHTML = esc(text.slice(0, i)) + '<i class="caret"></i>';
    if (text[i - 1] !== ' ' && i % 2) tone(1500 + (i % 4) * 90, 0.018, 'square', 0.02);
    await sleep(ms);
  }
  el.textContent = text;
}
async function payout(from, to) {
  const rows = [...$('clrRows').children], totalRow = rows.pop(), el = $('clrTotal');
  await sleep(350);
  for (let i = 0; i < rows.length; i++) {
    if (!$('screen-clear').classList.contains('active')) return;
    const r = rows[i], [lab, amt] = r.children;
    r.classList.replace('wait', 'typed');
    await typeInto(lab, r.dataset.l, 24);
    await typeInto(amt, r.dataset.a, 55);
    tone(988 + i * 120, 0.08, 'square', 0.05); tone(1319 + i * 120, 0.1, 'sine', 0.06, 0.05); buzz(10);
    flyCoin(amt, totalRow);
    await sleep(200);
  }
  totalRow.classList.replace('wait', 'typed');
  await typeInto(totalRow.children[0], totalRow.dataset.l, 24);
  await sleep(150);
  for (let k = 1; k <= 18; k++) { el.textContent = '$' + Math.round(from + (to - from) * k / 18); await sleep(35); }
  totalRow.classList.add('neon');
  [784, 988, 1319].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1, i * 0.07));
  await sleep(250); stampClear();
}
// a big ink stamp thumps onto the receipt: CLEARED!, or BOSS BEATEN with the knocked-out villain
function stampClear() {
  if (!$('screen-clear').classList.contains('active')) return;
  const host = $('clrRows'), boss = round && round.boss, s = document.createElement('div');
  host.querySelectorAll('.ink-stamp').forEach(e => e.remove()); document.querySelectorAll('.rc-medal').forEach(e => e.remove());
  s.className = 'ink-stamp' + (boss ? ' boss' : '');
  s.innerHTML = (boss ? `<span class="is-v">${villain(boss.id, 'beaten')}</span>` : '') + `<b>${boss ? 'Boss beaten' : 'Cleared!'}</b><i></i><i></i><i></i><i></i>`;
  host.appendChild(s);
  // each family finished this level adds a medal in the summary card's top corner
  const fams = (round && round.famWon) || [];
  if (fams.length) { const m = document.createElement('div'); m.className = 'rc-medal'; m.innerHTML = badge('medal') + `<b>${fams.map(esc).join(' & ')} family</b>`; document.querySelector('#screen-clear .clear-modal').appendChild(m); if (!still) setTimeout(() => { tone(1047, 0.12, 'triangle', 0.09); tone(1568, 0.16, 'triangle', 0.07, 0.06); }, 650); }
  if (still) return;
  setTimeout(() => { tone(70, 0.25, 'sine', 0.22); tone(150, 0.07, 'square', 0.06); buzz(40); }, 230);
}
function flyCoin(fromEl, toEl) {
  if (still || !fromEl) return;
  const app = document.querySelector('.app'), o = app.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), c = document.createElement('div');
  const x = a.left - o.left + a.width / 2, y = a.top - o.top + a.height / 2;
  c.className = 'fly-coin'; c.textContent = '$';
  c.style.left = x + 'px'; c.style.top = y + 'px';
  c.style.setProperty('--dx', (b.right - o.left - 34 - x) + 'px'); c.style.setProperty('--dy', (b.top - o.top + b.height / 2 - y) + 'px');
  app.appendChild(c); setTimeout(() => c.remove(), 650);
}
const chips = e => e.parts.map((p, k) => { const m = MORPHS[p], t = m[0].toLowerCase(); return `${k ? '<span class="plus">+</span>' : ''}<span class="nw-chip ${t}">${esc(showP(p))}<small>${esc(m[0] === 'P' ? m[1] : m[2])}</small></span>`; }).join('');
// the highest-scoring chain the player could still have made from the hand
/* ---------- winning page: the round is beaten; go on into Eternity or stop here ---------- */
function showWin() {
  const k = run.round || 0, wins = store.get('wins', {});
  wins[k] = (wins[k] || 0) + 1; store.set('wins', wins);
  addXP(150);
  $('winRound').textContent = ROUNDS[k].n; $('winRound').style.color = ROUNDS[k].c;
  const nx = k + 1, was = unlockedRound(), un = $('winUnlock');
  const step = !ROUNDS[k].open && nx <= LAST_STEP && nx > was, left = ROUNDS.filter((R, i) => !R.toeic && !roundBeaten(i)).length;
  if (step) store.set('unlocked', nx);
  un.style.setProperty('--rc', ROUNDS[step ? nx : k].c);
  un.innerHTML = k === TQ ? 'Play again for new questions, or go on into Eternity' : !step ? (left ? `<b>${left}</b> more round${left === 1 ? '' : 's'} to beat them all` : '')
    : `New round unlocked: <b>${esc(ROUNDS[nx].n)}</b>${ROUNDS[nx].ready ? '' : '. Its words are on the way.'}`;
  $('winStats').innerHTML = [
    ['Levels cleared', `${WIN_ANTE * 3} / ${WIN_ANTE * 3}`],
    ['Words made', run.found.length],
    ['Families completed', run.famDone.length],
    ...(k === TQ ? [['Questions right', `${run.tqRight || 0} / ${run.tqAsked || 0}`]] : []),
    ['Round bonus', '+150 XP']
  ].map(([l, v]) => `<div class="pay-row"><span>${l}</span><span class="amt">${v}</span></div>`).join('');
  $('winJokers').innerHTML = run.jokers.map(id => `<span class="wj">${face(JBY[id])}</span>`).join('');
  $('winJokers').hidden = !run.jokers.length;
  const eb = store.get(etKey(), null);
  $('winBest').textContent = eb ? `Your best: Stage ${anteOf(eb.level)}, ${eb.score.toLocaleString()} points` : '';
  $('winScore').textContent = '0';
  // every round beaten: the whole game is done, so the card becomes a certificate the student can keep
  const fin = !left && k !== TQ;
  document.querySelector('.win-card').classList.toggle('final', fin);
  document.querySelector('.win-title').textContent = fin ? 'Morpho complete!' : 'Round complete!';
  $('winRound').textContent = fin ? 'Every round beaten' : ROUNDS[k].n;
  if (fin) un.innerHTML = '';
  $('winFb').innerHTML = fbHTML('win');
  $('winCert').hidden = !fin;
  if (fin) {
    const fams = store.get('famsCol', []).length, rk = RANKS[rankOf(xp)].n;
    const day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    $('winCert').innerHTML = `<div class="wc-eyebrow">Certificate of</div><div class="wc-title">Word Mastery</div>
      <div class="wc-rounds">${ROUNDS.filter(R => !R.toeic).map(R => `<span style="--rc:${R.c}"><i></i>${esc(R.n)}</span>`).join('')}</div>
      <div class="wc-stats"><div><b>${wordbook.size.toLocaleString()}</b><span>words collected</span></div><div><b>${fams}</b><span>families completed</span></div><div><b>${esc(rk)}</b><span>rank</span></div></div>
      <div class="wc-date">${day}</div>`;
  }
  iris(() => { goTo('win'); rollWinScore(); }, $('btnGoShop'));
}
// the run's total score counts up, then lands with a pop
async function rollWinScore() {
  const el = $('winScore'), to = run.total || 0;
  confetti(120); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.09));
  if (still) { el.textContent = to.toLocaleString(); return; }
  await sleep(500);
  for (let k = 1; k <= 30; k++) { el.textContent = Math.round(to * k / 30).toLocaleString(); if (k % 3 === 0) tone(600 + k * 25, 0.03, 'square', 0.03); await sleep(40); }
  bounce(el, 'land'); tone(1319, 0.2, 'triangle', 0.12); buzz(30);
}
function bestInHand() {
  let top = null;
  for (const c of findWords(false)) {
    const seq = pathSeq(c.entry, fam() ? round.fixed : null);
    if (!seq) continue;
    const used = new Set(), tiles = [];
    let ok = true;
    for (const t of seq) {
      if (t === round.fixed && (!fam() || !tiles.length)) { tiles.push(round.pinTile); continue; }
      const i = round.hand.findIndex((h, k) => !used.has(k) && h.text === t);
      if (i < 0) { ok = false; break; }
      used.add(i); tiles.push({ ...round.hand[i], hi: i });
    }
    if (!ok) continue;
    const sc = scoreChain(tiles);
    if (sc.total && (!top || sc.total > top.total)) top = { total: sc.total, word: sc.rungs[sc.rungs.length - 1].entry.word };
  }
  return top;
}
function loseRun() {
  logLevel('lose');
  tone(220, 0.3, 'triangle', 0.08); tone(160, 0.5, 'triangle', 0.08, 0.25);
  if (run.level > best.level) best.level = run.level;
  store.set('best', best);
  noteRoundBest();
  run.total = (run.total || 0) + round.score;
  const newBest = run.eternity && saveEternity(), eb = store.get(etKey(), null);
  const sc = round.score, tg = round.target, short = Math.max(0, tg - sc), pct = Math.min(1, sc / tg), close = pct >= 0.8;
  const top = bestInHand();
  const lost = missedWords();
  missed = [...new Set([...lost, ...missed])].slice(0, 30); store.set('missed', missed);
  const list = lost.length ? `<div class="could"><div class="could-h">Words you could have made</div>${lost.map(w => { const e = BY_WORD.get(w); return `<div class="could-w"><b>${esc(w)}</b><small>${POS_NAME[e.pos]}</small><span>${esc(defOf(e))}${thOf(e) ? ` · ${esc(thOf(e))}` : ''}</span></div>`; }).join('')}</div>` : '';
  const tip = top && top.total < short && lost.length ? '' : top ? `<p class="miss-best"><b>${esc(top.word)}</b> was still in your hand: <b>${top.total.toLocaleString()}</b> points.${top.total >= short ? ' <span class="won">That would have won it!</span>' : ''}</p>` : '<p class="miss-best">No words were left in your hand.</p>';
  modal(run.eternity ? (newBest ? 'New Eternity best!' : 'Eternity over') : close ? 'So close!' : 'Out of plays', `<div class="lose-mascot">${mascot('sad')}</div><div class="miss"><div class="miss-num">${close ? 'Only ' : ''}<b>${short.toLocaleString()}</b> short</div>
    <div class="miss-bar"><i style="width:${(pct * 100).toFixed(1)}%"></i><span>${sc.toLocaleString()} / ${tg.toLocaleString()}</span></div></div>${tip}${list}${fbHTML('lose')}
    <div class="pay-row"><span>Reached</span><span class="amt">${stageLevel(run.level)}</span></div>
    <div class="pay-row"><span>Total score</span><span class="amt">${run.total.toLocaleString()}</span></div>
    ${run.eternity && eb ? `<div class="pay-row"><span>Eternity best</span><span class="amt">Stage ${anteOf(eb.level)} · ${eb.score.toLocaleString()}</span></div>`
      : `<div class="pay-row"><span>Best</span><span class="amt">${stageLevel(best.level)}</span></div>`}
    `,
    [{ label: 'Try again', cls: 'btn-blue', fn: () => { closeModal(); startRun(run ? run.round : 0); } }, { label: 'Menu', cls: 'btn-ghost', fn: () => { closeModal(); run = null; goTo('title'); } }], true);
}

/* ---------- iris transition: a circle closes on `from`, the screen swaps in the dark, the circle opens from the middle ---------- */
let irisBusy = false;
// the game opens dark; a circle opens from the logo to reveal the cover
function irisIntro(at) {
  if (still) return;
  const el = $('iris'), hole = el.firstElementChild, W = el.parentElement.clientWidth, H = el.parentElement.clientHeight;
  const o = el.parentElement.getBoundingClientRect(), r = at ? at.getBoundingClientRect() : o;
  const x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height / 2;
  hole.style.left = x + 'px'; hole.style.top = y + 'px';
  hole.style.transition = 'none'; hole.style.width = hole.style.height = '0px';
  el.style.zIndex = 95; el.classList.add('on'); void hole.offsetWidth;
  setTimeout(() => {
    const d = 2 * Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 8;
    hole.style.transition = 'width 760ms cubic-bezier(.5, 0, .3, 1), height 760ms cubic-bezier(.5, 0, .3, 1)';
    hole.style.width = hole.style.height = d + 'px';
    setTimeout(() => { el.classList.remove('on'); el.style.zIndex = ''; }, 780);
  }, 320);
}
function iris(swap, from, toEl) {
  if (irisBusy) return;
  if (still) { swap(); return; }
  irisBusy = true;
  const el = $('iris'), hole = el.firstElementChild, W = el.parentElement.clientWidth, H = el.parentElement.clientHeight;
  // put the hole at x, y and return the diameter that uncovers the whole screen from there
  const aim = (x, y) => { hole.style.left = x + 'px'; hole.style.top = y + 'px'; return 2 * Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 8; };
  const size = (d, ms, ease) => { hole.style.transition = ms ? `width ${ms}ms ${ease}, height ${ms}ms ${ease}` : 'none'; hole.style.width = hole.style.height = d + 'px'; void hole.offsetWidth; };
  const o = el.parentElement.getBoundingClientRect(), r = from ? from.getBoundingClientRect() : o;
  size(aim(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2), 0);
  el.classList.add('on'); void hole.offsetWidth;
  size(0, 480, 'cubic-bezier(.45, 0, .4, 1)');
  [523, 392, 294].forEach((f, i) => tone(f, 0.12, 'triangle', 0.08, i * 0.12));
  setTimeout(() => {
    setTimeout(() => {
      let ox = W / 2, oy = H / 2;
      if (toEl) { const t = toEl.getBoundingClientRect(); ox = t.left - o.left + t.width / 2; oy = t.top - o.top + t.height / 2; }
      size(aim(ox, oy), 0); size(0, 0); size(aim(ox, oy), 560, 'cubic-bezier(.5, 0, .3, 1)');
      [392, 523, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.09, i * 0.09));
      setTimeout(() => { el.classList.remove('on'); irisBusy = false; }, 580);
    }, 300);
    swap();
  }, 500);
}

/* ---------- shop ---------- */
// After a boss: three free rewards, take one
function rewardOptions() {
  const a = anteOf(run.level), owned = new Set(run.jokers), free = run.jokers.length < maxJ(), out = [];
  const pj = r => { const p = JOKERS.filter(j => j.r === r && !owned.has(j.id) && jOpen(j) && !out.some(o => o.id === j.id)); return p.length ? pick(p) : null; };
  const leg = free && Math.random() < 0.25 ? pj('l') : null, rare = free ? pj('r') : null;
  if (leg) out.push({ k: 'joker', id: leg.id, icon: face(leg), name: leg.name, pill: rarPill(leg), desc: hlDesc(leg.desc) });
  else if (rare) out.push({ k: 'joker', id: rare.id, icon: face(rare), name: rare.name, pill: rarPill(rare), desc: hlDesc(rare.desc) });
  const cash = 6 + 2 * a;
  const more = shuffle([
    { k: 'cash', v: cash, icon: '$', name: `$${cash} cash`, pill: '', desc: 'Spend it in the shop' },
    upPick() && (u => ({ k: 'up', id: u.id, icon: face(u), name: u.name, pill: '<span class="rar up">Upgrade</span>', desc: esc(u.desc) }))(UBY[upPick()]),
    (s => ({ k: 'study', id: s, icon: icon('study'), name: `Study ×2: ${CATS[s].n}`, pill: '', desc: '<b class="b">+20 Points</b> and <b class="r">+2 Boost</b> for these words' }))(studyPick()),
    run.enchants.length <= MAX_ENCHANTS - 2 && { k: 'gems', icon: gemSvg('opal'), name: '2 gem tiles', pill: '', desc: 'Two random gems in your next hand' }
  ].filter(Boolean));
  while (out.length < 3 && more.length) out.push(more.shift());
  return out;
}
function bossReward(then) {
  const opts = rewardOptions();
  bossReward.opts = opts; bossReward.then = then;
  modal('Boss reward', `<p class="center">Pick one. It's free!</p><div class="rw-list">${opts.map((o, i) => `<button class="shop-card rw-card${o.k === 'joker' ? ' r-' + JBY[o.id].r : ''}" data-reward="${i}"><div class="s-icon">${o.icon}</div><div class="s-info"><div class="s-name">${esc(o.name)}${o.pill}</div><div class="s-desc">${o.desc}</div></div></button>`).join('')}</div>`,
    [{ label: 'Skip', cls: 'btn-ghost', fn: () => { closeModal(); then(); } }], true, true);
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.07));
}
function takeReward(i) {
  const o = bossReward.opts[i]; if (!o) return;
  if (o.k === 'joker' && run.jokers.length < maxJ()) run.jokers.push(o.id);
  if (o.k === 'cash') run.money += o.v;
  if (o.k === 'up') { run.ups = run.ups || []; if (!run.ups.includes(o.id)) run.ups.push(o.id); }
  if (o.k === 'study') run.lv[o.id] = (run.lv[o.id] || 0) + 2;
  if (o.k === 'gems') for (let n = 0; n < 2; n++) run.enchants.push(pick(['amber', 'crystal', 'opal']));
  tone(988, 0.08); tone(1480, 0.16, 'sine', 0.1, 0.07); buzz(20); toast(`${o.name.replace(/<[^>]+>/g, '')}: yours!`);
  closeModal(); bossReward.then();
}
// the shopkeeper has a word for whatever you do in the shop
const SK = {
  hi: ['Welcome back!', 'Fresh stock today!', 'Take your time.', 'What will it be?'],
  boss: ['Boss down! Treat yourself.', 'What a fight! Shop time.'],
  buy: ['Great pick!', 'Ooh, nice one!', 'That one is a classic.', 'Good choice!'],
  study: ['Study hard!', 'Words are power!'],
  enchant: ['Shiny!', 'Handle with care!'],
  up: ['That lasts all run!'],
  reroll: ['Let me check the back…', 'New stock coming up!'],
  sell: ['I will take it!', 'Thanks for the trade!']
};
function shopSay(kind, text) {
  const b = $('skSay'), f = $('skFace'); if (!b) return;
  b.textContent = text || pick(SK[kind] || SK.hi); bounce(b, 'pop');
  clearTimeout(shopSay.t);
  const happy = kind === 'hi' || kind === 'boss';
  f.innerHTML = shopkeeper(happy ? 'happy' : 'cheer');
  if (!happy) shopSay.t = setTimeout(() => { f.innerHTML = shopkeeper('happy'); }, 900);
}
function openShop(from = $('btnGoShop')) {
  iris(() => {
    run.level++;
    shop = { reroll: 2, offers: [], gem: null, study: studyPick(), up: upPick() };
    rollShop(true);
    goTo('shop'); shopSay(round && round.boss ? 'boss' : 'hi');
  }, from);
}
function rollShop(first) {
  const owned = new Set(run.jokers);
  const w = rarWeights(anteOf(run.level)), pool = JOKERS.filter(j => !owned.has(j.id) && jOpen(j));
  shop.offers = [];
  // pick a rarity first (by its odds), then one power-up of that rarity
  for (let k = 0; k < 3 && pool.length; k++) {
    const tiers = ['c', 'r', 'l'].filter(t => pool.some(x => x.r === t)), t = wpick(tiers, tiers.map(x => w[x])), j = pick(pool.filter(x => x.r === t));
    shop.offers.push(j.id); pool.splice(pool.indexOf(j), 1);
  }
  shop.gem = pick(Object.keys(GEMS));
  shop.deal = first ? 0.5 : 0.05; shop.dealStudy = !!first;
}
const hlDesc = d => esc(d).replace(/[+×][\d.]+ Boost/g, m => `<b class="r">${m}</b>`).replace(/\+\d+ Points/g, m => `<b class="b">${m}</b>`);
// extras (Study, gems, upgrades) cost $1 more in the Stage 1 shops
const exCost = c => c + (anteOf(run.level) < 2 ? 1 : 0);
// a price button; when it cannot be bought it says why in a small second line
function priceBtn(attr, price, why) {
  const no = why || (run.money < price ? `Need $${price - run.money}` : '');
  return `<button class="btn btn-gold s-price" ${attr} ${no ? 'disabled' : ''}>$${price}${no ? `<small>${no}</small>` : ''}</button>`;
}
// "Fits your words": the one offer that helps the words made this run clearly more often than it helps an average word
const FIT_ON = { nouncol: c => c.pos === 'n', prepile: c => c.has.P, longhaul: c => c.tiles.length >= 4 };
const FIT_IDS = ['prefixpal', 'suffixsurf', 'noun', 'verb', 'adj', 'adv', 'negator', 'wordsmith', 'fullmonty', 'short', 'deepdive', 'wizard', 'nouncol', 'prepile', 'longhaul'];
function fitOffer() {
  const mine = [...new Set(run.wordsThisRun)].map(w => BY_WORD.get(w)).filter(Boolean);
  if (mine.length < 4) return null;
  const share = (list, j) => list.filter(e => { const c = { tiles: e.parts.map(text => ({ text })), word: e.word, pos: e.pos, has: {} }; e.parts.forEach(p => { c.has[typeOf(p)] = true; }); return (FIT_ON[j.id] || j.calc)(c); }).length / list.length;
  let top = null;
  shop.offers.filter(id => FIT_IDS.includes(id)).forEach(id => { const a = share(mine, JBY[id]), lift = a - share(ACT.words, JBY[id]); if (a >= 0.4 && lift >= 0.05 && (!top || lift > top.lift)) top = { id, lift }; });
  return top && top.id;
}
function renderShop() {
  run.ups = run.ups || [];
  const dl = still ? null : shop.deal, dealStudy = shop.dealStudy; shop.deal = null; shop.dealStudy = false;
  const dc = n => dl == null ? 'shop-card' : `shop-card deal" style="--i:${n};--b:${dl}s`;
  if (dl != null) for (let n = 0; n < 6; n++) tone(520 + n * 70, 0.05, 'triangle', 0.06, dl + 0.35 + n * 0.2);
  $('shopCoins').textContent = run.money;
  $('shopJCount').textContent = `${run.jokers.length ? 'Tap to sell · ' : ''}${run.jokers.length}/${maxJ()}`;
  const fit = fitOffer(), full = run.jokers.length >= maxJ() ? 'Slots full' : '';
  renderJokers('shopJokers');
  $('shopOffers').innerHTML = shop.offers.map(id => {
    const j = JBY[id], can = run.money >= j.cost && !full;
    return `<div class="r-${j.r}${can ? '' : ' cant'} ${dc(shop.offers.indexOf(id))}" data-card="${id}"><div class="s-icon">${face(j)}</div><div class="s-info"><div class="s-name">${esc(j.name)}${rarPill(j)}</div><div class="s-desc">${hlDesc(j.desc)}</div>${fit === id ? '<div class="s-fit">Fits your words</div>' : ''}</div>${priceBtn(`data-buy="${id}"`, j.cost, full)}</div>`;
  }).join('') || '<p class="sold">Sold out!</p>';
  const k = shop.study, st = catStats(k), cost = exCost(3 + st.l * 2);
  const short = { PRS: 'Full Word', MEGA: 'Mega Word' }[k] || CATS[k].n;
  const mini = (cls, kind, ic, name, desc, attr, price, can, why = '') => `<div class="${can ? '' : 'cant '}${cls}" data-info="${kind}">${ic}<div class="s-info"><div class="s-name">${esc(name)}</div><div class="s-desc">${desc}</div></div>${priceBtn(attr, price, why)}</div>`;
  const gone = (kind, text) => `<div class="shop-card gone"><div class="s-desc">${text}</div></div>`;
  $('shopStudy').innerHTML = mini(`e-study ${dealStudy ? dc(3) : 'shop-card'}`, 'Study', `<div class="s-icon">${icon('study')}</div>`, short, '<b class="b">+10 Points</b><br><b class="r">+1 Boost</b>', 'data-learn="1"', cost, run.money >= cost);
  const g = shop.gem && GEMS[shop.gem], queued = run.enchants.length ? `<br>Next hand: ${run.enchants.map(x => GEMS[x].name).join(', ')}` : '';
  $('shopEnchant').innerHTML = g ? mini(`e-${shop.gem} ${dc(4)}`, 'Enchant', `<div class="s-icon gemi ${shop.gem}">${gemSvg(shop.gem)}</div>`, g.name, { amber: '+$2 when played', opal: 'Any prefix or suffix', crystal: '<b class="r">×2 Boost</b>, may shatter' }[shop.gem], 'data-study="1"', exCost(g.cost), run.money >= exCost(g.cost) && run.enchants.length < MAX_ENCHANTS, run.enchants.length >= MAX_ENCHANTS ? `Max ${MAX_ENCHANTS}` : '') : gone('Enchant', 'Bought!' + queued);
  const u = shop.up && UBY[shop.up];
  $('shopUpgrade').innerHTML = u ? mini(`e-up ${dc(5)}`, 'Upgrade', `<div class="s-icon">${face(u)}</div>`, u.name, u.id === 'slot' ? 'Hold 6, not 5' : 'Every level this run', `data-up="${u.id}"`, exCost(u.cost), run.money >= exCost(u.cost))
    : gone('Upgrade', UPGRADES.every(x => hasUp(x.id)) ? 'All bought this run' : 'Bought! New one next shop');
  $('btnReroll').textContent = `Reroll · $${shop.reroll}`;
  $('btnReroll').disabled = run.money < shop.reroll;
}

/* ---------- rendering ---------- */
const scoreHTML = (v, g) => `<span><b>${v.toLocaleString()}</b><span class="goal">/ ${g.toLocaleString()}</span></span>`;
// a tap re-renders the play screen; these skip markup that has not changed, so the rest keeps its running animations
const setHTML = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
const tileKey = h => h.replace(/ deal(?=[" ])/, '').replace(/ style="(?:animation-delay:\d+ms|--dc:\d+;--dr:\d+)"/, '');
function patchKids(host, items) {
  const kids = host.children;
  if (kids.length !== items.length) { host.innerHTML = items.join(''); [...host.children].forEach((c, i) => { c._k = tileKey(items[i]); }); return; }
  items.forEach((h, i) => {
    // a newly dealt tile (it has the deal class) always goes in fresh
    const k = tileKey(h); if (kids[i]._k === k && k === h) return;
    const t = document.createElement('template'); t.innerHTML = h;
    const n = t.content.firstElementChild; n._k = k; kids[i].replaceWith(n);
  });
}
function renderJokers(id) {
  let h = '';
  const nj = run ? maxJ() : 5;
  const none = id === 'playJokers' && run && !run.jokers.length;
  $(id).classList.toggle('none', none);
  if (none) { $(id).style.gridTemplateColumns = ''; setHTML($(id), '<div class="j-none">Power-ups you buy in the Shop appear here</div>'); return; }
  $(id).style.gridTemplateColumns = `repeat(${nj}, 1fr)`;
  for (let i = 0; i < nj; i++) {
    const jid = run && run.jokers[i];
    h += jid ? `<div class="j-slot filled r-${JBY[jid].r}" data-jk="${i}" role="button" tabindex="0" aria-label="${esc(JBY[jid].name)}"><span class="jb">${face(JBY[jid])}</span>${JBY[jid].grow && !jNow(JBY[jid]).startsWith('+0 ') ? `<b class="jg-n">${esc(jNow(JBY[jid]).replace(/ (Boost|Points)$/, ''))}</b>` : ''}</div>`
      : '<div class="j-slot"></div>';
  }
  setHTML($(id), h);
}
// The word's parts in reading order: prefix | root | suffix | suffix (no empty slots, centred)
function slotLayout(spelled) {
  const by = k => spelled.filter(t => typeOf(t.text) === k);
  return [...by('P'), ...by('R'), ...by('S')];
}
const seenTiles = new Set();
// tiles deal up from below, one column after another (Roots, Prefixes, Suffixes), top to bottom
function dealVars(i) {
  const ty = round.slotType[i], cols = fam() ? ['P', 'S'] : ['R', 'P', 'S'];
  return ` style="--dc:${Math.max(0, cols.indexOf(ty))};--dr:${round.slotType.slice(0, i).filter(x => x === ty).length}"`;
}
const PZ = ''; // tiles are plain squircles (the puzzle tabs were removed)
// amber tiles: dollar signs floating up behind the word
const drift = (txt, k = 1) => '<span class="cash" aria-hidden="true">' + [[8, 17, 3.4, 0], [27, 11, 4.2, 1.9], [46, 14, 3.8, .9], [66, 20, 4.6, 2.8], [84, 12, 3.6, 1.4], [16, 10, 4.4, 3.1], [74, 15, 4, .3]].map(([x, s, d, w]) => `<i style="left:${x}%;font-size:${s * k}px;animation-duration:${d}s;animation-delay:-${w}s">${txt}</i>`).join('') + '</span>';
const CASH = drift('$'), PLUS = drift('+' + PIN_BONUS, .85);
// what floats behind the letters of each special tile, and what a screen reader hears
const GEM_FX = { amber: CASH, crystal: drift('×2', .9), opal: drift('?', 1.45) }, GEM_SAY = { amber: '+$2', crystal: '×2 Boost', opal: 'Opal' };
function tileBtn(t, i) {
  const at = round.chain.indexOf(i);
  if (t.gem === 'opal' && !t.as) {
    const cls = ['affix-btn', 'gem-opal', round.slotType[i] === 'P' ? 'prefix' : 'suffix'];
    if (round.dsel.includes(i)) cls.push('dsel');
    let od = '';
    if (!seenTiles.has(t.id)) { cls.push('deal'); seenTiles.add(t.id); od = dealVars(i); }
    return `<button class="${cls.join(' ')}" data-i="${i}" aria-label="Opal, any ${round.slotType[i] === 'P' ? 'prefix' : 'suffix'}"${od}>${PZ}${GEM_FX.opal}<div class="t">?</div></button>`;
  }
  const text = tt(t), ty = typeOf(text);
  const cls = ['affix-btn', { P: 'prefix', R: 'root', S: 'suffix' }[ty]];
  if (t.gem) cls.push('gem-' + t.gem);
  if (bossIs('once') && ty !== 'R' && round.usedAff.includes(text)) cls.push('usedup');
  if (at >= 0) cls.push('selected');
  if (round.dsel.includes(i)) cls.push('dsel');
  if (round.hl && round.hl.includes(i)) cls.push('hint-glow');
  if (ty === 'S' && at < 0 && round.lastSufs.includes(text)) cls.push('streak-glow');
  let dd = '';
  if (!seenTiles.has(t.id)) { cls.push('deal'); seenTiles.add(t.id); dd = dealVars(i); }
  return `<button class="${cls.join(' ')}" data-i="${i}"${t.gem ? ` aria-label="${esc(affixForm(text))}, ${GEM_SAY[t.gem]}"` : ''}${dd}>${ty !== 'R' ? PZ : ''}${at >= 0 ? `<i class="ord">${at + 1}</i>` : ''}${t.gem ? GEM_FX[t.gem] : ''}<div class="t${text.length > 7 ? ' nar' : ''}${text.length > 10 ? ' xnar' : ''}">${esc(affixForm(text))}</div></button>`;
}
function pinBtn() {
  const f = round.fixed, on = round.chain.includes(-1);
  const cls = ['affix-btn', 'pinned', typeOf(f) === 'S' ? 'suffix' : 'prefix'];
  if (on) cls.push('selected');
  else if (typeOf(f) === 'S' && round.lastSufs.includes(f)) cls.push('streak-glow');
  if (round.hl && round.hl.includes(-1)) cls.push('hint-glow');
  return `<button class="${cls.join(' ')}" data-pin aria-label="${esc(affixForm(f))}, +${PIN_BONUS} Boost">${PZ}${PLUS}${on ? `<i class="ord">${round.chain.indexOf(-1) + 1}</i>` : ''}<div class="t">${esc(affixForm(f))}</div></button>`;
}
// the word trail: one chip for each word played this level, then a faint slot for each play left
const MELODY = [523, 587, 659, 784, 880, 1047];
let trailWait = false;
function renderTrail() {
  const t = round.trail || [];
  setHTML($('wordTrail'), t.map((w, i) => `<span class="wt${trailWait && i === t.length - 1 ? ' wait' : ''}">${esc(w)}</span>`).join('') + '<i class="wt-slot"></i>'.repeat(Math.max(0, Math.min(6, round.plays))));
}
// the played word shrinks and slides from the title into the next free spot of the trail; a new word is already
// flying into the Collection book, so its chip just pops into place instead
function trailFly(word, quiet) {
  const land = () => { trailWait = false; if (!round || !$('wordTrail')) return; renderTrail(); const c = [...document.querySelectorAll('#wordTrail .wt')].pop(); if (c) bounce(c, 'in'); tone(1319, 0.05, 'sine', 0.06); };
  const wt = $('wordTitle'), from = wt.getBoundingClientRect(), to = document.querySelector('#wordTrail .wt-slot');
  if (still || !to || !from.width) return;
  if (quiet) { trailWait = true; setTimeout(land, skip ? 0 : 450); return; }
  const b = to.getBoundingClientRect(), f = document.createElement('span');
  f.className = 'trail-fly'; f.textContent = word; f.style.font = getComputedStyle(wt).font; document.querySelector('.app').appendChild(f);
  const o = f.parentElement.getBoundingClientRect(), r = f.getBoundingClientRect(), dx = b.left + b.width / 2 - (from.left + from.width / 2), dy = b.top + b.height / 2 - (from.top + from.height / 2);
  f.style.left = (from.left - o.left + from.width / 2 - r.width / 2) + 'px'; f.style.top = (from.top - o.top + from.height / 2 - r.height / 2) + 'px';
  trailWait = true;
  f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(.42)`, opacity: .6 }], { duration: skip ? 60 : 460, easing: 'cubic-bezier(.5, 0, .3, 1)' }).onfinish = () => {
    f.remove(); land();
  };
}
function renderPlay() {
  if (!round) return;
  const r = round;
  $('hudLvl').textContent = anteOf(r.n);
  document.querySelector('.lvl-box .k').textContent = run && run.eternity ? 'Eternity' : 'Stage';
  document.querySelector('.lvl-box').classList.toggle('eternity', !!(run && run.eternity));
  setHTML($('hudDots'), [0, 1, 2].map(i => `<i class="${i < posOf(r.n) ? 'done' : i === posOf(r.n) ? 'on' : ''}${i === 2 ? ' boss' : ''}"></i>`).join(''));
  document.querySelector('.lvl-box').classList.toggle('boss', !!r.boss);
  $('hudVillain').hidden = true;
  $('mission').hidden = !r.boss; if (r.boss) setHTML($('mission'), `<span class="boss">${esc(r.boss.desc)}</span>`);
  $('playJokers').classList.toggle('off', bossIs('cut'));
  renderTrail();
  $('progTxt').innerHTML = scoreHTML(r.score, r.target);
  $('progFill').style.width = Math.min(100, r.score / r.target * 100) + '%'; fuseAt(r.score / r.target);
  $('progWrap').classList.toggle('daily', !!r.daily);
  if (r.daily && r.stars) { $('progWrap').style.setProperty('--s1', r.stars[0] / r.stars[2] * 100 + '%'); $('progWrap').style.setProperty('--s2', r.stars[1] / r.stars[2] * 100 + '%'); }
  coinTick(run.money);
  $('playsLeft').innerHTML = `<b>${r.plays}</b> left`; $('playsLeft').classList.toggle('last', r.plays === 1);
  $('discardNum').textContent = r.discards;
  $('hintNum').textContent = r.hints;
  renderJokers('playJokers');
  // builder
  const tiles = chainTiles(), res = tiles.length ? scoreChain(tiles) : { rungs: [], total: 0 };
  const last = res.rungs[res.rungs.length - 1];
  const w = last ? last.entry.word : '';
  const prevW = $('wordTitle').dataset.w || '';
  if (!w) $('wordTitle').textContent = r.dmode ? 'Swap tiles' : 'Pick a root';
  else if (w !== prevW) {
    clearTimeout(settleTitle.t);
    $('wordTitle').innerHTML = titleHTML(w, prevW, tiles, tiles.length === (renderPlay.n || 0) + 1);
    const snip = !!$('wordTitle').querySelector('.snip');
    $('wordTitle').classList.toggle('snipping', snip);
    if (snip) { setTimeout(() => { tone(2600, 0.025, 'square', 0.04); tone(1900, 0.03, 'square', 0.04, 0.03); buzz(8); }, 430); settleTitle.t = setTimeout(settleTitle, 1300); }
  }
  renderPlay.n = tiles.length;
  $('wordTitle').classList.toggle('empty', !w); $('wordTitle').classList.toggle('long', w.length > 9); $('wordTitle').classList.toggle('xl', w.length > 12);
  $('wordTitle').classList.toggle('wave', !!w && w !== prevW);
  $('wordTitle').dataset.w = w;
  $('wordUnderline').style.background = w ? (last.fresh && !last.zero ? 'var(--gold)' : 'var(--muted)') : 'var(--panel-border)';
  $('chipsVal').textContent = last && last.fresh ? last.chips : 0;
  $('multVal').textContent = last && last.fresh ? fmtMult(last.mult) : 0;
  // the stage shows only the word and Chips × Mult; this line is for hints and warnings
  $('wordDef').innerHTML = r.msg || '';
  $('wordDef').hidden = !r.msg;
  const wm = $('wordMean');
  if (wm.dataset.w !== w) {
    wm.classList.remove('is-new');
    wm.innerHTML = !last ? '' : `<span class="pos">${POS_SHORT[last.entry.pos] || ''}</span>${last.entry.root ? 'root word: add a prefix or suffix' : esc(defOf(last.entry))}${thLine(last.entry)}`;
    wm.dataset.w = w;
    if (w) bounce(wm, 'swap');
  }

  // slots
  const lay = slotLayout(last ? last.tiles : []);
  let sh = '';
  for (const t of lay) {
    const ty = { P: 'prefix', R: 'root', S: 'suffix' }[typeOf(t.text)];
    sh += `<div class="w-slot filled ${ty}${t.hi === -1 ? ' pin' : ''}${t.gem ? ' g-' + t.gem : ''}" data-tid="${t.id}" data-text="${esc(t.text)}">${ty !== 'root' ? PZ : ''}${esc(showP(t.text))}</div>`;
  }
  const sr = $('slotsRow'), before = {};
  sr.querySelectorAll('[data-tid]').forEach(x => { before[x.dataset.tid] = x.getBoundingClientRect().left; });
  sr.innerHTML = sh;
  // parts already in the word slide aside to make room for the new one
  sr.querySelectorAll('[data-tid]').forEach(x => {
    if (!(x.dataset.tid in before)) return;
    x.style.animation = 'none';
    const dx = before[x.dataset.tid] - x.getBoundingClientRect().left;
    if (!still && Math.abs(dx) > 1 && x.animate) x.animate([{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.3, 1.45, .5, 1)' });
  });

  // columns
  const idx = ty => r.slotType.map((t, i) => t === ty ? i : -1).filter(i => i >= 0);
  document.querySelector('.board-cols').classList.toggle('fam-top', fam());
  if (fam()) {
    patchKids($('col1'), [`<div class="family-box">${eyesHTML('big')}<div class="w${r.fixed.length > 7 ? ' long' : ''}">${esc(r.fixed)}</div></div>`]);
  } else {
    patchKids($('col1'), idx('R').map(i => tileBtn(r.hand[i], i)));
  }
  const pinIn = ty => r.kind === 'affix' && typeOf(r.fixed) === ty ? pinBtn() : '';
  patchKids($('preCol'), [pinIn('P'), ...idx('P').map(i => tileBtn(r.hand[i], i))].filter(Boolean));
  patchKids($('sufCol'), [pinIn('S'), ...idx('S').map(i => tileBtn(r.hand[i], i))].filter(Boolean));

  // buttons
  $('btnBank').disabled = busy || r.dmode || !tiles.length;
  $('btnDiscard').disabled = busy || (!r.dmode && r.discards <= 0);
  $('discardLbl').textContent = r.dmode ? (r.dsel.length ? `Swap ${r.dsel.length}` : 'Cancel') : '';
  $('btnDiscard').classList.toggle('on', r.dmode);
  $('btnHint').disabled = busy || r.hints <= 0 || r.dmode;
  $('btnUndo').disabled = busy || !r.chain.length || r.dmode;
  breathSoon();
  setLook(...eyeLook);
  tutApply();
}

/* ---------- screens, toast, modal ---------- */
function goTo(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${name}`));
  if (musicFits()) musicStart(); else musicStop();
  bgMode = name === 'play' ? 'blue' : 'mixed';
  bgTint = name === 'play' && round ? (round.boss ? 'rgba(255,107,107,.14)' : ROUNDS[(run && run.round) || 0].tint) : null;
  if (still) drawBg();
  if (name === 'play') renderPlay();
  if (name === 'shop') renderShop();
  if (name === 'title') { updateTitle(); tut = null; }
  if (name !== 'play') { tutApply(); hideSheet(); }
}
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1700); }
let modalBtns = [], modalLocked = false;
function modal(title, html, buttons, locked, wide) {
  document.querySelector('.modal-box').classList.toggle('wide', !!wide);
  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = html;
  modalBtns = buttons && buttons.length ? buttons : [{ label: 'Close', cls: 'btn-blue' }];
  modalLocked = !!locked; $('modalBtns').hidden = false;
  $('modalBtns').innerHTML = modalBtns.map((b, i) => `<button class="btn ${b.cls || 'btn-slate'}" data-mb="${i}">${esc(b.label)}</button>`).join('');
  $('modalBg').classList.add('open');
}
function closeModal() { $('modalBg').classList.remove('open'); }
function jokerModal(i, inShop) {
  const j = JBY[run.jokers[i]], sell = Math.floor(j.cost / 2);
  modal(j.name, `<div class="big-face">${face(j)}</div>${j.r !== 'c' ? `<p class="center">${rarPill(j)}</p>` : ''}<p class="center">${hlDesc(j.desc)}</p>${jNow(j) ? `<p class="center j-now">Now: ${hlDesc(jNow(j))}</p>` : ''}`, [
    { label: `Sell for $${sell}`, cls: 'btn-red', fn: () => { run.jokers.splice(i, 1); if (run.jg) delete run.jg[j.id]; run.money += sell; tone(980, 0.08); closeModal(); if (inShop) { renderShop(); shopSay('sell', `Sold for $${sell}. ${pick(SK.sell)}`); } else { toast(`Sold ${j.name} for $${sell}`); renderPlay(); } } },
    { label: 'Close', cls: 'btn-ghost' }
  ]);
}
// An unfound word keeps its length secret except for the part that makes it different:
// helplessly → ••••••••ly   unkind → un••••
// every root played this level (the pinned family root first, then the most used)
function levelRoots() {
  const n = {};
  if (round.kind === 'root' && ACT.fam[round.fixed]) n[round.fixed] = 1e6;
  round.levelWords.forEach(w => BY_WORD.get(w).parts.filter(p => typeOf(p) === 'R' && ACT.fam[p] && ACT.fam[p].length >= 2).forEach(p => { n[p] = (n[p] || 0) + 1; }));
  return Object.entries(n).sort((x, y) => y[1] - x[1]).map(x => x[0]);
}
// show one root's family; with several roots, a row of root chips switches between them
function showFamily(rt, roots, base = 0.1) {
  const fw = ACT.fam[rt], got = fw.filter(w => wordbook.has(w)).length;
  $('clrNwHdr').innerHTML = `${esc(rt[0].toUpperCase() + rt.slice(1))} family <span class="tree-count">${got} / ${fw.length}</span>`;
  $('clrNwHdr').hidden = false;
  const tabs = roots.length > 1 ? `<div class="tree-roots">${roots.map(r => `<button class="tr${r === rt ? ' on' : ''}" data-root="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : '';
  $('clrWords').innerHTML = tabs + familyTree(rt, base);
  setTimeout(drawTree, 50); setTimeout(drawTree, 700);
}
// root on top, then words with 2, 3, 4 parts. New this level glow, found before are solid, missing are silhouettes.
// Each word hangs under the word it grew from (help › helpful › unhelpful), joined by lines.
function familyTree(rt, base = 0) {
  const parentOf = e => { const s = pathSeq(e, rt); const p = s && s.length > 2 ? wordFor(s.slice(0, -1)) : null; return p ? p.word : rt; };
  const tiers = {}, order = { [rt]: 0 };
  ACT.fam[rt].forEach(w => { const e = BY_WORD.get(w); (tiers[e.parts.length] = tiers[e.parts.length] || []).push({ e, p: parentOf(e) }); });
  const fresh = new Set(round.newWords);
  const chip = ({ e, p }) => wordbook.has(e.word)
    ? `<button class="tw ${fresh.has(e.word) ? 'new' : 'got'}" data-w="${esc(e.word)}" data-p="${esc(p)}" data-tdef="${esc(e.word)}" style="--d:${Math.random().toFixed(2)}">${esc(e.word)}</button>`
    : `<span class="tw miss" data-w="${esc(e.word)}" data-p="${esc(p)}">${esc(silhouette(e))}</span>`;
  const rows = Object.keys(tiers).sort().map((k, n) => {
    const t = tiers[k].sort((x, y) => (order[x.p] ?? 99) - (order[y.p] ?? 99));
    t.forEach((x, i) => { order[x.e.word] = i; });
    return `<div class="tier" style="--t:${n + 1}">${t.map(chip).join('')}</div>`;
  });
  return `<div class="tree${still ? '' : ' grow'}" style="--base:${base}s"><svg class="tree-lines" aria-hidden="true"></svg><div class="tier root" style="--t:0"><span class="tw rootw" data-w="${esc(rt)}">${esc(rt)}</span></div>${rows.join('')}</div>`;
}
// draw a curved line from each word down to the words grown from it
function drawTree() {
  const tree = document.querySelector('#clrWords .tree'); if (!tree) return;
  const svg = tree.querySelector('.tree-lines'), o = tree.getBoundingClientRect();
  svg.setAttribute('width', o.width); svg.setAttribute('height', o.height);
  if (!tree.dataset.t0) tree.dataset.t0 = Date.now();
  svg.style.setProperty('--el', (Date.now() - tree.dataset.t0) / 1000 + 's');
  svg.innerHTML = [...tree.querySelectorAll('[data-p]')].map(c => {
    const p = tree.querySelector(`[data-w="${CSS.escape(c.dataset.p)}"]`); if (!p) return '';
    const a = p.getBoundingClientRect(), b = c.getBoundingClientRect();
    const x1 = a.left - o.left + a.width / 2, y1 = a.bottom - o.top, x2 = b.left - o.left + b.width / 2, y2 = b.top - o.top, ym = (y1 + y2) / 2;
    return `<path class="${c.classList.contains('miss') ? 'miss' : c.classList.contains('new') ? 'new' : 'got'}" style="--t:${c.closest('.tier').style.getPropertyValue('--t') || 1}" d="M${x1} ${y1} C${x1} ${ym} ${x2} ${ym} ${x2} ${y2}"/>`;
  }).join('');
  svg.querySelectorAll('path').forEach(p => { p.style.setProperty('--len', p.getTotalLength()); });
}
function silhouette(e) {
  const lastK = e.parts[e.parts.length - 1], lastP = showP(lastK), firstP = showP(e.parts[0]);
  if (typeOf(lastK) === 'S' && e.word.endsWith(lastP)) return '•'.repeat(e.word.length - lastP.length) + lastP;
  if (typeOf(e.parts[0]) === 'P') return firstP + '•'.repeat(e.word.length - firstP.length);
  return '•'.repeat(e.word.length);
}
const WORD_ORDER = [...new Set(Object.keys(FAM).sort().flatMap(r => FAM[r]))];
function collectionModal(tab = 'words') {
  const found = WORDS.filter(w => wordbook.has(w.word)).length;
  const plays = Object.values(playCount).reduce((a, b) => a + b, 0);
  const fav = obj => Object.entries(obj).sort((a, b) => b[1] - a[1])[0];
  const favW = fav(playCount), favP = fav(Object.fromEntries(Object.entries(affixCount).filter(([k]) => typeOf(k) === 'P'))), favS = fav(Object.fromEntries(Object.entries(affixCount).filter(([k]) => typeOf(k) === 'S')));
  const fams = Object.keys(FAM).filter(r => FAM[r].length >= 2).map(r => {
    const ws = FAM[r].map(w => BY_WORD.get(w)).sort((a, b) => a.parts.length - b.parts.length || a.word.localeCompare(b.word));
    return { r, ws, f: ws.filter(e => wordbook.has(e.word)).length, n: ws.length };
  });
  const done = fams.filter(x => x.f === x.n).length, bonus = startBonus(), nextAt = (Math.floor(wordbook.size / 25) + 1) * 25;
  const head = `<div class="wb-top"><div class="miss-bar wb-bar"><i style="width:${(found / WORDS.length * 100).toFixed(1)}%"></i><span>${found} / ${WORDS.length} words</span></div>
    <div class="col-stats">
      <div><b>${plays}</b><span>words scored</span></div>
      <div><b>${done}</b><span>families done</span></div>
      <div><b>+$${bonus}</b><span>start bonus</span></div>
    </div>
    <div class="col-favs">${favW ? `Favorite word <b>${esc(favW[0])}</b> ×${favW[1]}` : 'Play words to see your favorites'}${favP ? ` · <b>${esc(affixForm(favP[0]))}</b> ×${favP[1]}` : ''}${favS ? ` · <b>${esc(affixForm(favS[0]))}</b> ×${favS[1]}` : ''}</div>
    <p class="wb-next">${bonus >= 17 ? 'Start bonus is at its maximum.' : `${nextAt - wordbook.size} more word${nextAt - wordbook.size === 1 ? '' : 's'} to start every run with +$${bonus + 1}.`}${wordbook.size < 100 ? ` Gold tiles at 100 words.` : ''} Completing a family gives +50 XP.</p></div>
    <div class="tabs">${[['words', 'Words'], ['families', 'Families'], ['affixes', 'Prefix & suffix']].map(([k, l]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'words') {
    const list = WORD_ORDER.map(w => BY_WORD.get(w)).filter(e => colFilter === 'all' || (colFilter === 'found') === wordbook.has(e.word));
    body = `<div class="filters">${[['all', 'All'], ['found', 'Played'], ['missing', 'Missing']].map(([k, l]) => `<button data-filter="${k}" class="${k === colFilter ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="cgrid">${list.map(e => wordbook.has(e.word)
        ? `<button class="cg on" data-def="${esc(e.word)}"><b>${esc(e.word)}</b><span>${playCount[e.word] ? '×' + playCount[e.word] : '✓'}</span></button>`
        : `<span class="cg"><b>${esc(silhouette(e))}</b><span>${POS_NAME[e.pos]}</span></span>`).join('') || '<p class="sold">Nothing here yet.</p>'}</div>`;
  } else if (tab === 'families') {
    fams.sort((a, b) => (b.f > 0) - (a.f > 0) || (b.f / b.n) - (a.f / a.n) || b.f - a.f || a.r.localeCompare(b.r));
    body = `<div class="fam-list">${fams.map(x => `<div class="fam-row${x.f === x.n ? ' done' : ''}${x.f ? '' : ' fresh'}"><div class="fam-h"><b>${esc(x.r)}</b><span>${x.f} / ${x.n}</span>${x.f === x.n ? '<span class="fam-badge">Complete</span>' : ''}</div><div class="fam-w">${x.ws.map(e => wordbook.has(e.word)
      ? `<button class="wf" data-def="${esc(e.word)}">${esc(e.word)}</button>` : `<span class="wu">${esc(silhouette(e))}</span>`).join('')}</div></div>`).join('')}</div>`;
  } else {
    const cell = k => { const ws = WORDS.filter(w => w.parts.includes(k)), f = ws.filter(w => wordbook.has(w.word)).length, n = affixCount[k] || 0;
      return `<div class="cg af${n ? ' on' : ''}"><b>${esc(affixForm(k))}</b><span>${n ? `played ×${n}` : 'not played'}</span><span>${f} / ${ws.length} words</span><i class="afbar"><em style="width:${(f / ws.length * 100).toFixed(0)}%"></em></i></div>`; };
    const sorted = t => POOL[t].slice().sort((a, b) => (affixCount[b] || 0) - (affixCount[a] || 0) || a.localeCompare(b));
    body = `<h4 class="col-h">Prefixes</h4><div class="cgrid">${sorted('P').map(cell).join('')}</div><h4 class="col-h">Suffixes</h4><div class="cgrid">${sorted('S').map(cell).join('')}</div>`;
  }
  modal('Collection', head + body + '<p class="wb-next center">Tap a played word for its meaning.</p>', [{ label: 'Close', cls: 'btn-blue' }], false, true);
  collectionModal.tab = tab;
}
const wordbookModal = () => collectionModal(collectionModal.tab || 'words');
function howModal(after) {
  modal('How to play', `<p><b>1. Climb.</b> Start from a <b>root</b>, then tap a <b>prefix</b> or <b>suffix</b>. Every step must be a real word: help › helpful › unhelpful.</p>
    <p><b>2. Every rung scores.</b> Each new word you reach earns its own <b class="b">Points</b> × <b class="r">Boost</b>. Press <b>PLAY</b> to score the whole chain.</p>
    <p><b>3. Pinned tiles.</b> Word Family levels give you the root. Affix Bonus levels pin a prefix or suffix worth +${PIN_BONUS} Boost.</p>
    <p><b>4. Suffix streak.</b> Reuse a suffix from your last word for +${STREAK_STEP}, +${STREAK_STEP * 2}, +${STREAK_STEP * 3}… Boost.</p>
    <p><b>5. Hot streak.</b> Beat your last play's score to heat up: +10% to the whole play per step, up to +50%. A smaller play cools it down.</p>
    <p><b>6. Families.</b> Find every word with one root during a run (help › helper › helpful…) for bonus points and $.</p>
    <p><b>7. Gems.</b> <b>Amber</b> pays +$2. <b>Opal</b> becomes any prefix or suffix. <b>Crystal</b> gives ×2 Boost and comes back after a play, but may shatter. Buy Enchant cards in the Shop to get more.</p>
    <p><b>8. Rounds, stages and levels.</b> Each round has ${WIN_ANTE} stages, and each stage has 3 levels: Word Family, Affix Bonus, then a Boss. Beat all ${WIN_ANTE * 3} levels (Stage ${WIN_ANTE}) to finish the round. Then keep going in Eternity: goals keep rising, a boss every 3 levels, and your total score counts until you lose a level.</p>
    <p><b>9. Review.</b> Words you have not made for a while come back in your hand. Make one again for +$1.</p>
    <p><b>10. Stuck?</b> Hold any tile to see what it means. Undo, Discard to swap tiles, or use a Hint. Spelling changes as words grow: complete + ion → completion.</p>`,
    [{ label: 'Got it', cls: 'btn-blue', fn: typeof after === 'function' ? after : null }]);
}
function settingsModal(back) {
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-set="${key}" data-val="${v}" class="${String(crt[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const row = (l, s) => `<div class="set-row"><span>${l}</span>${s}</div>`;
  const body = row('Animations', `<div class="seg"><button data-motion="1" class="${still ? '' : 'on'}">On</button><button data-motion="0" class="${still ? 'on' : ''}">Off</button></div>`)
    + row('CRT screen', seg('on', [[true, 'On'], [false, 'Off']]))
    + (crt.on ? row('Strength', seg('level', [[1, 'Low'], [2, 'Med'], [3, 'High']]))
      + row('Scanlines', seg('scan', [[true, 'On'], [false, 'Off']]))
      + row('Flicker', seg('flick', [[true, 'On'], [false, 'Off']]))
      + row('Curved edges', seg('curve', [[true, 'On'], [false, 'Off']]))
      + row('Colour fringe', seg('fringe', [[true, 'On'], [false, 'Off']])) : '')
    + row('Sound', `<div class="seg"><button data-sound="1" class="${soundOn ? 'on' : ''}">On</button><button data-sound="0" class="${soundOn ? '' : 'on'}">Off</button></div>`)
    + row('Tiles', `<div class="seg">${Object.entries(SKINS).map(([k, l]) => { const lk = lockOf('skin', k); return `<button data-skin="${k}" class="${style.skin === k ? 'on' : ''}${lk ? ' locked' : ''}" ${lk ? `data-lock="${esc(lk)}"` : ''}>${l}</button>`; }).join('')}</div>`)
    + row('Mascot', `<div class="seg masc">${Object.keys(MASCOTS).map(k => { const lk = lockOf('mascot', k); return `<button data-masc="${k}" class="m-${k}${style.mascot === k ? ' on' : ''}${lk ? ' locked' : ''}" ${lk ? `data-lock="${esc(lk)}"` : ''} aria-label="${k}"></button>`; }).join('')}</div>`)
    + row('Music', `<div class="seg"><button data-music="1" class="${MUS.on ? 'on' : ''}">On</button><button data-music="0" class="${MUS.on ? '' : 'on'}">Off</button></div>`);
  modal('Settings', `<div class="settings">${body}</div>`, [{ label: 'Done', cls: 'btn-blue', fn: () => { closeModal(); if (back) back(); } }]);
  settingsModal.back = back;
}
function menuModal() {
  modal('Paused', '', [
    { label: 'Resume', cls: 'btn-blue' },
    { label: `Sound: ${soundOn ? 'On' : 'Off'}`, cls: 'btn-slate', fn: () => { toggleMute(); menuModal(); } },
    { label: 'Settings', cls: 'btn-slate', fn: () => settingsModal(menuModal) },
    { label: 'Collection', cls: 'btn-slate', fn: wordbookModal },
    { label: 'How to play', cls: 'btn-slate', fn: () => howModal() },
    { label: 'Quit run', cls: 'btn-red', fn: () => { closeModal(); if (run && run.eternity) { run.total += round ? round.score : 0; saveEternity(); } run = null; round = null; goTo('title'); updateTitle(); } }
  ]);
}
function updateTitle() {
  { const s = dailyStreak(), done = dailyData().last === dayKey();
    $('btnDaily').innerHTML = `<span>Daily challenge</span><span class="dl-chip${done ? ' done' : ''}">${done ? 'Done ✓' : 'New'}</span><span class="dl-streak${s ? '' : ' zero'}"><i class="flame"></i>${s}</span>`; }
  { const r = rankOf(xp), lo = RANKS[r].xp, nx = RANKS[r + 1];
    $('rankCard').innerHTML = `<span class="rk-badge">${r + 1}</span><span class="rk-mid"><b>${RANKS[r].n}</b><i class="xp-bar"><em style="width:${nx ? Math.min(100, (xp - lo) / (nx.xp - lo) * 100) : 100}%"></em></i></span><span class="rk-xp">${nx ? `${xp.toLocaleString()} / ${nx.xp.toLocaleString()}` : xp.toLocaleString()} XP</span>`; } { const eb = store.get('eternity', null);
    $('bestInfo').innerHTML = best.level ? `Best: Stage ${anteOf(best.level)} · ${wordbook.size}/${WORDS.length} words found${eb ? `<br>Eternity best: Stage ${anteOf(eb.level)} · ${eb.score.toLocaleString()} points` : ''}` : `${WORDS.length} words to discover`; } }
const ICON = {
  on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>',
  bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><g class="lid"><path d="M4 7h16M9 7V4.5h6V7"/></g><path d="M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><g class="rays"><path d="M12 -2.5v-2M3.5 1.5L2 0M20.5 1.5L22 0M0 9h-2M24 9h2"/></g><path class="glass" d="M12 2.5a6.5 6.5 0 0 0-4 11.6c.8.7 1 1.4 1 2.4h6c0-1 .2-1.7 1-2.4a6.5 6.5 0 0 0-4-11.6z"/><path d="M9 18h6M10 21.5h4"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 3.5V8h4.5"/></svg>'
};
[['btnDiscard', 'bin'], ['btnUndo', 'undo'], ['btnHint', 'bulb'], ['btnMenu', 'menu'], ['btnReset', 'reset']].forEach(([id, k]) => { if ($(id)) $(id).innerHTML = ICON[k]; });
$('btnWordbook').insertAdjacentHTML('afterbegin', BOOK); $('clrBook').querySelector('svg').outerHTML = BOOK; $('skFace').innerHTML = shopkeeper('happy');
function toggleMute() { soundOn = !soundOn; store.set('sound', soundOn); $('btnTitleMute').innerHTML = ICON[soundOn ? 'on' : 'off']; if (soundOn && musicFits()) musicStart(); else musicStop(); }

/* ---------- events ---------- */
// hold a tile to see what it means; the tap that ends a hold does not play the tile
let pressT = null, held = false;
function tileMeaning(b) {
  const text = b.hasAttribute('data-pin') ? round.fixed : tt(round.hand[+b.dataset.i]);
  if (!text || text === '?' || !MORPHS[text]) return;
  const m = MORPHS[text], ty = m[0], ex = WORDS.find(w => w.parts.includes(text) && wordbook.has(w.word)) || WORDS.find(w => w.parts.includes(text));
  const tip = $('tip'), r = b.getBoundingClientRect(), o = document.querySelector('.app').getBoundingClientRect();
  tip.className = 'tip ' + { P: 'prefix', R: 'root', S: 'suffix' }[ty];
  tip.innerHTML = `<b>${esc(affixForm(text))}</b> ${ty === 'R' ? `<span>${esc(m[2])}</span>` : `<span>“${esc(m[1])}”${ty === 'S' ? ' ' + esc(m[2]) : ''}</span>`}${ex ? `<em>e.g. ${esc(ex.word)}</em>` : ''}`;
  tip.style.left = Math.min(Math.max(r.left - o.left + r.width / 2, 90), o.width - 90) + 'px';
  tip.style.top = (r.top - o.top - 8) + 'px';
  tip.classList.add('on'); tone(880, 0.05, 'sine', 0.05); buzz(12);
}
const hideTip = () => { clearTimeout(pressT); $('tip').classList.remove('on'); };
document.querySelector('.board-cols').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-i],[data-pin]'); held = false; clearTimeout(pressT);
  if (!b || busy || !round) return;
  pressT = setTimeout(() => { held = true; tileMeaning(b); }, 420);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => document.querySelector('.board-cols').addEventListener(ev, hideTip));
document.querySelector('.board-cols').addEventListener('contextmenu', e => e.preventDefault());
document.querySelector('.board-cols').addEventListener('click', e => { if (held) { held = false; e.stopImmediatePropagation(); } }, true);
document.querySelector('.board-cols').addEventListener('click', e => {
  const b = e.target.closest('[data-i],[data-pin]'); if (!b) return;
  if (b.hasAttribute('data-pin')) {
    if (busy || round.dmode) return;
    if (round.chain.includes(-1)) { if (round.chain[round.chain.length - 1] === -1) undo(); else toast('Remove the last tile first'); }
    else tryAdd(-1);
  } else tapTile(+b.dataset.i);
});
$('slotsRow').addEventListener('click', e => {
  const s = e.target.closest('[data-tid]'); if (!s || busy) return;
  const last = round.chain[round.chain.length - 1];
  const lastId = last === -1 ? 0 : last != null ? round.hand[last].id : null;
  if (lastId != null && +s.dataset.tid === lastId) undo(); else if (round.chain.length) toast('Tap Undo to take back the last tile');
});
$('btnBank').addEventListener('click', () => play().catch(err => { console.error(err); busy = false; setFire(0); renderPlay(); }));
$('btnUndo').addEventListener('click', undo);
$('btnDiscard').addEventListener('click', discard);
$('btnHint').addEventListener('click', hint);
$('btnMenu').addEventListener('click', menuModal);
$('screen-play').addEventListener('pointerdown', () => { if (busy) skip = true; });
const jkTap = (id, inShop) => $(id).addEventListener('click', e => { const j = e.target.closest('[data-jk]'); if (j && !busy) jokerModal(+j.dataset.jk, inShop); });
jkTap('playJokers', false); jkTap('shopJokers', true);
$('shopOffers').addEventListener('click', e => {
  const b = e.target.closest('[data-buy]'); if (!b) return;
  const j = JBY[b.dataset.buy];
  if (run.money < j.cost || run.jokers.length >= maxJ()) return;
  const ic = b.closest('.shop-card').querySelector('.s-icon'), from = ic.getBoundingClientRect(), clone = ic.cloneNode(true);
  run.money -= j.cost; run.jokers.push(j.id); shop.offers = shop.offers.filter(x => x !== j.id);
  tone(988, 0.08); tone(1319, 0.14, 'sine', 0.1, 0.06); bounce($('shopCoinPill'), 'bump'); renderShop(); shopSay('buy', `${j.name}? ${pick(SK.buy)}`);
  flyJoker(from, $('shopJokers').children[run.jokers.length - 1], clone);
});
function flyJoker(from, slot, clone) {
  if (still || !slot) return;
  const app = document.querySelector('.app'), o = app.getBoundingClientRect(), d = slot.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'fly-joker'; f.appendChild(clone);
  Object.assign(f.style, { left: from.left - o.left + 'px', top: from.top - o.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  f.style.setProperty('--dx', (d.left + d.width / 2 - from.left - from.width / 2) + 'px');
  f.style.setProperty('--dy', (d.top + d.height / 2 - from.top - from.height / 2) + 'px');
  f.style.setProperty('--s', Math.min(d.width, d.height) / from.width * 0.8);
  app.appendChild(f); slot.style.visibility = 'hidden';
  setTimeout(() => { f.remove(); slot.style.visibility = ''; bounce(slot, 'got'); tone(660, 0.1, 'triangle', 0.12); tone(1320, 0.12, 'sine', 0.08, 0.05); buzz(12); }, 500);
}
// tap an extra (not its price) for the full explanation
document.querySelector('.shop-minis').addEventListener('click', e => {
  const c = e.target.closest('[data-info]'); if (!c || e.target.closest('.s-price')) return;
  const kind = c.dataset.info, k = shop.study, st = catStats(k), g = GEMS[shop.gem], u = UBY[shop.up], made = (run.catUse || {})[k];
  const [t, d] = kind === 'Study' ? [CATS[k].n, `Level ${st.l + 1} → ${st.l + 2}: <b class="b">+10 Points</b> and <b class="r">+1 Boost</b> for these words (now ${st.c} × ${st.m}).${made ? ` You made <b>${made}</b> this run.` : ''}`]
    : kind === 'Enchant' ? [g.name, `${hlDesc(g.desc)}. Turns a tile in your next hand.${run.enchants.length ? ` Already waiting: ${run.enchants.map(x => GEMS[x].name).join(', ')}.` : ''}`] : [u.name, `${esc(u.desc)}.`];
  modal(`${kind}: ${t}`, `<p class="center">${d}</p>`, [{ label: 'Close', cls: 'btn-blue' }]);
});
$('shopStudy').addEventListener('click', e => {
  if (!e.target.closest('[data-learn]')) return;
  const k = shop.study, l = run.lv[k] || 0, cost = exCost(3 + l * 2);
  if (run.money < cost) return;
  run.money -= cost; run.lv[k] = l + 1; shop.study = studyPick(shop.study);
  tone(988, 0.08); bounce($('shopCoinPill'), 'bump'); renderShop(); shopSay('study', `${CATS[k].n} is now level ${l + 2}. ${pick(SK.study)}`);
});
$('shopEnchant').addEventListener('click', e => {
  if (!e.target.closest('[data-study]') || !shop.gem) return;
  const g = GEMS[shop.gem];
  if (run.money < exCost(g.cost) || run.enchants.length >= MAX_ENCHANTS) return;
  run.money -= exCost(g.cost); run.enchants.push(shop.gem); shop.gem = null;
  tone(988, 0.08); tone(1480, 0.14, 'sine', 0.1, 0.07); bounce($('shopCoinPill'), 'bump'); renderShop(); shopSay('enchant', `${g.name} enchant is ready for your next hand!`);
});
$('shopUpgrade').addEventListener('click', e => {
  const b = e.target.closest('[data-up]'); if (!b) return;
  const u = UBY[b.dataset.up];
  if (!u || run.money < exCost(u.cost) || hasUp(u.id)) return;
  run.money -= exCost(u.cost); run.ups.push(u.id); shop.up = null;
  tone(988, 0.08); tone(1480, 0.14, 'sine', 0.1, 0.07); bounce($('shopCoinPill'), 'bump'); renderShop(); shopSay('up', `${u.name} for the rest of this run!`);
});
$('btnReroll').addEventListener('click', () => { if (run.money < shop.reroll) return; run.money -= shop.reroll; shop.reroll++; rollShop(false); tone(600, 0.09); renderShop(); shopSay('reroll'); });
$('btnNextLvl').addEventListener('click', () => iris(startRound, $('btnNextLvl')));
$('clrWords').addEventListener('click', e => { const rb = e.target.closest('[data-root]'); if (rb) { tone(700, 0.06, 'sine', 0.07); showFamily(rb.dataset.root, winRound.roots || [rb.dataset.root]); return; } const w = e.target.closest('[data-tdef]'); if (!w) return; const en = BY_WORD.get(w.dataset.tdef); if (en) toast(`${en.word} (${POS_NAME[en.pos]}): ${en.def}`); });
$('btnGoShop').addEventListener('click', () => {
  tone(900, 0.1);
  const next = run && run.won && !run.eternity && run.level === WIN_ANTE * 3 ? showWin : () => openShop();
  if (tqOn() && round && !round.quizzed) { round.quizzed = true; quiz(() => $('btnGoShop').click()); return; }
  if (run && run.tutorial) finishTutorial();
  else if (round && round.boss && !round.rewarded) { round.rewarded = true; bossReward(next); }
  else next();
});
$('btnEternity').addEventListener('click', () => {
  run.eternity = true; useEternity();
  [392, 523, 784].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, i * 0.1));
  openShop($('btnEternity'));
});
$('btnWinHome').addEventListener('click', () => { tone(620, 0.09); const tq = tqOn(); run = null; round = null; if (tq) { goTo('title'); updateTitle(); } else openRounds(); });
/* ---------- TOEIC questions: one sentence with a blank after every cleared level ----------
   Missed questions come back first in a later run; then words like the ones just made; then the least seen */
const QUIZ_PAY = 3;
const QUIZ = TOEIC_QUIZ.trim().split('\n').map(l => { const [cat, s, a, o, th, why] = l.split('|'); return { cat: +cat, s, a, o: o.split(','), th, why }; });
let tqStats = store.get('tqstats', { seen: {}, miss: [], right: 0, asked: 0 });
function pickQuiz() {
  const c = tqTopic(), used = run.tqUsed || (run.tqUsed = []);
  let pool = QUIZ.filter(q => (c < 0 || q.cat === c) && !used.includes(q.a + q.cat));
  if (!pool.length) { run.tqUsed = []; pool = QUIZ.filter(q => c < 0 || q.cat === c); }
  const roots = new Set(round.levelWords.flatMap(w => BY_WORD.get(w).parts).filter(p => typeOf(p) === 'R'));
  const near = q => { const e = BY_WORD.get(q.a.toLowerCase()); return e && e.parts.some(p => roots.has(p)) ? 1 : 0; };
  const rank = q => (tqStats.miss.includes(q.a + q.cat) ? -100 : 0) - near(q) * 0.5 + (tqStats.seen[q.a + q.cat] || 0);
  return shuffle(pool.slice()).sort((a, b) => rank(a) - rank(b))[0];
}
function quiz(next) {
  const q = pickQuiz(), id = q.a + q.cat, opts = shuffle([q.a, ...q.o]);
  run.tqUsed.push(id);
  const [pre, post] = q.s.split('____');
  modal('Fill in the blank', `<p class="qz-s">${esc(pre)}<span class="qz-gap" id="qzGap"></span>${esc(post)}</p>
    <div class="qz-opts">${opts.map(o => `<button data-qz="${esc(o)}">${esc(o)}</button>`).join('')}</div>
    <div class="qz-why" id="qzWhy" role="status" hidden></div>`, [{ label: 'Continue', cls: 'btn-blue', fn: () => { closeModal(); next(); } }], true, true);
  $('modalBtns').hidden = true;
  $('modalBody').querySelector('.qz-opts').addEventListener('click', e => {
    const b = e.target.closest('[data-qz]'); if (!b || b.disabled) return;
    const ok = b.dataset.qz === q.a;
    $('modalBody').querySelectorAll('[data-qz]').forEach(x => { x.disabled = true; x.classList.add(x.dataset.qz === q.a ? 'yes' : x === b ? 'no' : 'dim'); });
    const gap = $('qzGap'); gap.textContent = q.a; gap.classList.add('in');
    run.tqAsked = (run.tqAsked || 0) + 1; tqStats.asked++; tqStats.seen[id] = (tqStats.seen[id] || 0) + 1;
    tqStats.miss = tqStats.miss.filter(x => x !== id);
    if (ok) { run.tqRight = (run.tqRight || 0) + 1; tqStats.right++; run.money += QUIZ_PAY; addXP(10); [659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.12, i * 0.07)); buzz(20); }
    else { tqStats.miss.push(id); tone(220, 0.16, 'square', 0.05); }
    store.set('tqstats', tqStats);
    const why = $('qzWhy'); why.hidden = false;
    why.innerHTML = `<b class="${ok ? 'ok' : 'bad'}">${ok ? `Correct! +$${QUIZ_PAY}` : `The answer is “${esc(q.a)}”`}</b><p lang="th">${esc(q.th)}</p><p lang="th" class="qz-tip">${esc(q.why)}</p>`;
    $('modalBtns').hidden = false; $('modalBtns').querySelector('button').focus({ preventScroll: true });
    const box = document.querySelector('.modal-box'); box.scrollTo({ top: box.scrollHeight, behavior: still ? 'auto' : 'smooth' });
  });
}
function openToeic() {
  const acc = tqStats.asked ? `<p class="center tq-acc">Questions right so far: <b>${tqStats.right} / ${tqStats.asked}</b></p>` : '';
  const go = easy => () => { easyMode = easy; store.set('easy', easy); closeModal(); iris(() => startRun(TQ), $('btnToeic')); };
  modal('TOEIC mode', `<ol class="tq-steps">${[...TOEIC_TOPICS, 'All topics'].map((t, i) => `<li><i>${i + 1}</i>${esc(t)}</li>`).join('')}</ol>
    <p class="center">Build business words, then fill in a blank after every level. A right answer pays $${QUIZ_PAY}.</p>
    <p class="center" lang="th">มีคำแปลและคำอธิบายภาษาไทย</p>${acc}
    <p class="center tq-note">Practice only. Not made or endorsed by ETS, the owner of the TOEIC test.</p>`,
    [{ label: 'Start', cls: 'btn-blue', fn: go(false) }, { label: 'Start on Easy', cls: 'btn-ghost', fn: go(true) }]);
}
/* ---------- round select: each round is a lesson topic; beat one to open the next ---------- */
function renderMode() {
  $('modeSeg').innerHTML = [[true, 'Easy'], [false, 'Normal']].map(([v, l]) => `<button data-easy="${v}" aria-pressed="${easyMode === v}" class="${easyMode === v ? 'on' : ''}">${l}</button>`).join('');
  $('modeNote').textContent = easyMode ? 'Lower goals, plus an extra play and hint every level' : 'Full goals';
}
function openRounds() { renderMode(); renderRounds(); goTo('rounds'); }
function renderRounds() {
  const wins = store.get('wins', {}), rb = store.get('roundBest', {});
  $('roundList').innerHTML = ROUNDS.map((R, k) => {
    if (R.toeic) return ''; // it has its own button on the title screen
    const locked = !roundOpen(k), soon = !locked && !R.ready;
    const status = locked ? `${icon('lock')}Beat ${esc(ROUNDS[k - 1].n)} to unlock`
      : soon ? 'Unlocked. Its words are on the way.'
      : wins[k] ? `Beaten ${wins[k]}×` : rb[k] >= WIN_ANTE * 3 ? 'Beaten' : rb[k] ? `Best: Stage ${anteOf(rb[k])} of ${WIN_ANTE}` : 'New';
    return `${R.open && !ROUNDS[k - 1].open ? '<div class="round-more">More topics, open to everyone</div>' : ''}<button class="round-card${locked ? ' locked' : ''}${soon ? ' soon' : ''}" data-round="${k}" style="--rc:${R.c};--i:${k}"${locked || soon ? ' aria-disabled="true"' : ''}>
      <span class="rc-num">${k + 1}</span>
      <span class="rc-mid"><b>${esc(R.n)}</b><span class="rc-about">${esc(R.about)}</span><span class="rc-status">${status}</span></span>
      <span class="rc-cefr">${R.cefr}</span></button>`;
  }).join('');
}
$('roundList').addEventListener('click', e => {
  const b = e.target.closest('[data-round]'); if (!b) return;
  const k = +b.dataset.round;
  if (!roundOpen(k)) { toast(`Beat ${ROUNDS[k - 1].n} to unlock`); bounce(b, 'nope'); tone(220, 0.09, 'square', 0.05); return; }
  if (!ROUNDS[k].ready) { toast('Words for this round are on the way'); return; }
  tone(620, 0.09); iris(() => startRun(k), b);
});
$('modeSeg').addEventListener('click', e => { const b = e.target.closest('[data-easy]'); if (!b) return; easyMode = b.dataset.easy === 'true'; store.set('easy', easyMode); tone(560, 0.06, 'sine', 0.07); renderMode(); });
$('btnRoundsBack').addEventListener('click', () => { tone(520, 0.06); goTo('title'); });
$('btnPlay').addEventListener('click', () => {
  tone(620, 0.09);
  if (LOG && !player) { askPlayer(() => $('btnPlay').click()); return; }
  if (!store.get('seen', false)) {
    store.set('seen', true);
    modal('New to Morpho?', '<p class="center">A 1-minute tutorial shows you how to grow words and score.</p>', [
      { label: 'Play the tutorial', cls: 'btn-blue', fn: startTutorial },
      { label: 'Skip to a run', cls: 'btn-ghost', fn: () => { closeModal(); startRun(); } }
    ], true);
  } else openRounds();
});
$('btnToeic').addEventListener('click', () => {
  tone(620, 0.09); if (LOG && !player) { askPlayer(() => $('btnToeic').click()); return; }
  if (store.get('seen', false)) { openToeic(); return; }
  store.set('seen', true);
  modal('New to Morpho?', '<p class="center">A 1-minute tutorial shows you how to grow words and score.</p>', [
    { label: 'Play the tutorial', cls: 'btn-blue', fn: startTutorial }, { label: 'Skip to TOEIC', cls: 'btn-ghost', fn: openToeic }], true);
});
$('btnDaily').addEventListener('click', () => { tone(620, 0.09); if (LOG && !player) { askPlayer(() => $('btnDaily').click()); return; } startDaily(); });
$('playerTag').addEventListener('click', () => askPlayer());
playerTag();
$('rankCard').addEventListener('click', () => { tone(560, 0.07); ranksModal(); });
$('btnWordbook').addEventListener('click', () => { tone(500, 0.07); wordbookModal(); });
$('btnHowTo').addEventListener('click', () => { tone(500, 0.07); howModal(); });
$('btnTutorial').addEventListener('click', () => { tone(620, 0.09); startTutorial(); });
$('btnTitleMute').addEventListener('click', toggleMute);
$('btnSettings').addEventListener('click', () => { tone(500, 0.07); settingsModal(); });
applyCrt();
applyStyle();
$('btnReset').addEventListener('click', () => modal('Reset progress?', '<p>This clears your Collection and best level on this device.</p>', [
  { label: 'Reset', cls: 'btn-red', fn: () => { wordbook = new Set(); best = { level: 0 }; wordClock = 0; lastMade = {}; missed = []; store.set('wordclock', 0); store.set('lastmade', {}); store.set('missed', []); tqStats = { seen: {}, miss: [], right: 0, asked: 0 }; store.set('tqstats', tqStats); try { localStorage.removeItem('morpho2_eternitytq'); } catch (e) {} store.set('wordbook', []); store.set('best', best); store.set('unlocked', 0); store.set('roundBest', {}); store.set('wins', {}); try { localStorage.removeItem('morpho2_eternity'); } catch (e) {} closeModal(); updateTitle(); toast('Progress reset'); } },
  { label: 'Cancel', cls: 'btn-ghost' }
]));
$('modalBody').addEventListener('click', e => {
  const st = e.target.closest('[data-set]');
  if (st) { const k = st.dataset.set, v = st.dataset.val; crt[k] = v === 'true' ? true : v === 'false' ? false : +v; store.set('crt', crt); applyCrt(); tone(520, 0.05, 'sine', 0.06); settingsModal(settingsModal.back); return; }
  const sn = e.target.closest('[data-sound]');
  if (sn) { if ((sn.dataset.sound === '1') !== soundOn) toggleMute(); settingsModal(settingsModal.back); return; }
  const lk = e.target.closest('[data-lock]'); if (lk) { toast(`${lk.dataset.lock} to unlock this`); tone(220, 0.08, 'square', 0.05); return; }
  const sk = e.target.closest('[data-skin]'); if (sk) { style.skin = sk.dataset.skin; store.set('style', style); applyStyle(); tone(660, 0.06, 'sine', 0.07); settingsModal(settingsModal.back); return; }
  const ms = e.target.closest('[data-masc]'); if (ms) { style.mascot = ms.dataset.masc; store.set('style', style); tone(660, 0.06, 'sine', 0.07); settingsModal(settingsModal.back); return; }
  const mo = e.target.closest('[data-motion]'); if (mo) { setMotion(mo.dataset.motion === '1'); tone(520, 0.05, 'sine', 0.06); settingsModal(settingsModal.back); return; }
  const mu = e.target.closest('[data-music]');
  if (mu) { MUS.on = mu.dataset.music === '1'; store.set('music', MUS.on); if (MUS.on && musicFits()) musicStart(); else musicStop(); settingsModal(settingsModal.back); return; }
  const tb = e.target.closest('[data-tab]'); if (tb) { collectionModal(tb.dataset.tab); return; }
  const fl = e.target.closest('[data-filter]'); if (fl) { colFilter = fl.dataset.filter; collectionModal('words'); return; }
  const tb2 = e.target.closest('[data-tutnext]'); if (tb2) return;
  const rw = e.target.closest('[data-reward]'); if (rw) { takeReward(+rw.dataset.reward); return; }
  const w = e.target.closest('[data-def]'); if (!w) return;
  const en = BY_WORD.get(w.dataset.def); if (en) toast(`${en.word} (${POS_NAME[en.pos]}): ${defOf(en)}${playCount[en.word] ? ` · played ×${playCount[en.word]}` : ''}`);
});
$('coach').addEventListener('pointerdown', () => { if (busy) skip = true; });
$('coach').addEventListener('click', e => {
  if (e.target.closest('[data-tutnext]')) { tut.step++; tone(620, 0.07); tutApply(); }
  else if (e.target.closest('[data-tutskip]')) { tut = null; tutApply(); toast('Tutorial off. Keep playing!'); }
});
$('sheet').addEventListener('click', hideSheet);
$('modalBtns').addEventListener('click', e => { const b = e.target.closest('[data-mb]'); if (!b) return; const fn = modalBtns[+b.dataset.mb].fn; fn ? fn() : closeModal(); });
$('modalBg').addEventListener('click', e => { if (e.target === $('modalBg') && !modalLocked && modalBtns.length > 1) closeModal(); });

/* ---------- keep the run when the page is updated mid-game ---------- */
function snapshot() {
  if (!run) return {};
  return { run, shop, uid, screen: (document.querySelector('.screen.active') || {}).id, round: round && { ...round, played: [...round.played] } };
}
function boot(data) {
  $('btnTitleMute').innerHTML = ICON[soundOn ? 'on' : 'off'];
  if (data && data.run && data.run.v === 2 && !data.run.tutorial && data.round && data.round.slotType) {
    run = data.run; shop = data.shop || null; uid = data.uid || uid;
    round = { ...data.round, played: new Set(data.round.played), dmode: false, dsel: [] };
    if (tqOn()) useToeic();
    if (data.screen === 'screen-shop' && shop) { goTo('shop'); return; }
    if (data.screen === 'screen-play') { goTo('play'); return; }
  }
  openSplash(); goTo('title');
}
window.claude?.hot?.snapshot?.(snapshot);
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
window.__morpho = { get ACT() { return ACT; }, BY_WORD, MORPHS, useRound, showWin, openRounds, ROUNDS, startDaily, dayKey, get xp() { return xp; }, addXP, get style() { return style; }, get mus() { return MUS; }, get run() { return run; }, get round() { return round; }, get shop() { return shop; }, WORDS, FAM, wordFor, findWords, scoreChain, chainTiles, startRun, startTutorial, get tut() { return tut; }, tryAdd, play, pathSeq, tapTile, discard, target, JBY };
}

/* ---------- phone feel: keep the browser's own gestures out of the game ---------- */
(() => {
  const field = t => t && t.closest && t.closest('input, textarea');
  const stop = e => { if (!field(e.target) && e.cancelable) e.preventDefault(); };
  ['contextmenu', 'selectstart', 'dragstart', 'dblclick'].forEach(n => document.addEventListener(n, stop));
  // pinch zoom (Safari sends its own gesture events)
  ['gesturestart', 'gesturechange'].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));
  // a drag scrolls a list only while that list has room to move; otherwise it would drag the whole page
  let x0 = 0, y0 = 0;
  document.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!e.cancelable) return;
    if (e.touches.length > 1) { e.preventDefault(); return; }
    const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
    if (Math.hypot(dx, dy) < 6 || field(e.target)) return;   // a shaky tap is still a tap
    if (Math.abs(dy) >= Math.abs(dx)) for (let n = e.target; n && n !== document.body; n = n.parentElement) {
      const room = n.scrollHeight - n.clientHeight;
      if (room > 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (dy > 0 ? n.scrollTop > 0 : n.scrollTop < room - 1)) return;
    }
    e.preventDefault();
  }, { passive: false });
  // back to the top-left corner after the keyboard closes or the phone turns
  const home = () => { if (!field(document.activeElement)) window.scrollTo(0, 0); };
  window.addEventListener('resize', home);
  document.addEventListener('focusout', () => setTimeout(home, 120));
})();
