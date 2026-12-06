// part1cle HUD maker: data, preview, editing UI
const $ = id => document.getElementById(id);
// ================================================================== data
const THEME_KEYS = ['ink', 'dim', 'muted', 'accent'];
const THEME_DEF = { accent: '#a2ef44', surface: '#141419', alpha: 90, ink: '#ffffff', dim: '#c3c2b7', muted: '#8a8a82' };
const PRESETS = [['BoatLabs lime', '#a2ef44'], ['Ice', '#4cc9f0'], ['Pink', '#ff4fa3'], ['Orange', '#ff8a1f'], ['Purple', '#a053fd'], ['Red', '#ff4545'], ['Gold', '#ffd23f'], ['White', '#f2f2f2']];
const VALUES = {
  kmh: ['Speed km/h', 87], mph: ['Speed mph', 54], ms: ['Speed m/s', 24.2], top: ['Top speed (km/h)', 132], drift: ['Drift angle', 14],
  g: ['G-force', 1.3], turn: ['Turn rate', 42], fps: ['FPS', 144], ping: ['Ping', 23], level: ['XP level', 57],
  name: ['Your name', 'part1cle'], pos: ['Race position', 2], racers: ['Racers', 8], lap: ['Lap', 3], laps: ['Total laps', 5], event: ['Event name', 'Harbour GP']
};
const BARS = {
  speed: ['Speed (km/h)', '(speed or 0) * 3.6', 'kmh'],
  drift: ['Drift angle', 'math.abs(driftAngle or 0)', 'drift'],
  g: ['G-force', 'math.abs(gForce or 0)', 'g'],
  turn: ['Turn rate', 'math.abs(angularVelocity or 0)', 'turn'],
  fps: ['FPS', '(fps or 0)', 'fps'],
  ping: ['Ping', '(ping or 0)', 'ping']
};
const KEYS = { forward: 'pressingForward', back: 'pressingBack', left: 'pressingLeft', right: 'pressingRight' };
const LIT = [['none', 'Never'], ['forward', 'Forward key'], ['back', 'Back key'], ['left', 'Left key'], ['right', 'Right key']];
const CORNERS = [['all', 'All corners'], ['left', 'Left side only'], ['right', 'Right side only']];
const PAD = 6;

const T = (x, y, text, o = {}) => Object.assign({ type: 'text', x, y, text, color: 'ink', bold: false, scale: 1, align: 'left', shadow: false }, o);
const B = (x, y, w, h, value, max, o = {}) => Object.assign({ type: 'bar', x, y, w, h, value, max, color: 'accent', track: '#ffffff', trackAlpha: 15, radius: 0 }, o);
const BOX = (x, y, w, h, o = {}) => Object.assign({ type: 'box', x, y, w, h, color: '#ffffff', alpha: 15, radius: 2, corners: 'all', border: 0, borderColor: 'accent', borderAlpha: 100 }, o);
const BTN = (x, y, w, h, label, o = {}) => Object.assign({ type: 'button', x, y, w, h, label, color: '#ffffff', alpha: 12, radius: 3, corners: 'all', border: 0, borderColor: 'accent', borderAlpha: 100, labelColor: 'ink', bold: true, scale: 1, lit: 'none', litColor: 'accent', litLabel: '#111111' }, o);
const TYPE_NAME = { text: 'Text', bar: 'Bar', box: 'Box', button: 'Button' };

// Exact copy of bb_boat_hud_modules/boatlabs/scoreboard.lua (flat) and scoreboard_rounded.lua, race tower with sample rows
function blBoard(rounded) {
  const S = '#141419', W = 224, G = '#0ca30c', R = '#d03b3b', els = [];
  const rows = [['1', 'Hazel_R', '-1.204', R, '#e63946'], ['2', 'Wakeboard', '-0.381', R, '#457b9d'], ['3', '{name}', '', '', '#a2ef44'], ['4', 'DriftKing', '+0.512', G, '#f4a261'], ['5', 'Tidal', '+2.087', G, '#8338ec']];
  const tH = 25, rH = rows.length * 11 + 2, dH = 24, gap = rounded ? 0 : 2;
  const y1 = tH + gap, y2 = y1 + rH + gap, total = y2 + dH;
  if (rounded) els.push(BOX(0, 0, W, total, { color: S, alpha: 90, radius: 6, corners: 'left' }), BOX(0, 6, 2, 8, { color: 'accent', alpha: 100, radius: 0 }));
  else els.push(BOX(0, 0, W, tH, { color: S, alpha: 90, radius: 0 }), BOX(0, y1, W, rH, { color: S, alpha: 90, radius: 0 }), BOX(0, y2, W, dH, { color: S, alpha: 90, radius: 0 }), BOX(0, 0, 2, 14, { color: 'accent', alpha: 100, radius: 0 }));
  els.push(BOX(0, 14, 2, 11, { color: 'accent', alpha: 100, radius: 0 }), T(6, 3, '{event}', { color: 'accent', bold: true }), T(6, 13, 'Heat 2', { color: 'dim' }));
  if (rounded) els.push(BOX(0, y1, W, 1, { color: '#ffffff', alpha: 20, radius: 0 }));
  rows.forEach((r, i) => {
    const y = y1 + 1 + i * 11, me = r[2] === '';
    if (i % 2 === 1) els.push(BOX(0, y, W, 11, { color: '#ffffff', alpha: 8, radius: 0 }));
    if (me) els.push(BOX(0, y, W, 11, { color: '#ffffff', alpha: 13, radius: 0 }), BOX(0, y, 2, 11, { color: 'accent', alpha: 100, radius: 0 }));
    els.push(T(15, y + 2, r[0], { align: 'right', color: i === 0 ? 'accent' : me ? 'ink' : 'dim' }),
      BOX(18, y + 3, 2, 7, { color: r[4], alpha: 100, radius: 0 }), BOX(21, y + 3, 2, 7, { color: r[4], alpha: 100, radius: 0 }),
      BOX(27, y + 2, 8, 8, { color: '#9c7356', alpha: 100, radius: 0 }),
      T(38, y + 2, r[1], { color: me ? 'ink' : 'dim' }));
    if (r[2]) els.push(T(221, y + 2, r[2], { align: 'right', color: r[3] }));
  });
  if (!rounded) els.push(BOX(0, y2, W, 1, { color: '#ffffff', alpha: 20, radius: 0 }));
  else els.push(BOX(0, y2, W, 1, { color: '#ffffff', alpha: 20, radius: 0 }));
  els.push(T(3, y2 + 3, 'LAP {lap}/{laps}', { color: 'dim' }), T(221, y2 + 3, '-0.312', { align: 'right', color: G }),
    T(3, y2 + 14, 'BEST 1:02.345', { color: 'dim' }), T(221, y2 + 14, 'FL 1:01.987', { align: 'right', color: '#a053fd' }));
  return { name: rounded ? 'BoatLabs scoreboard rounded' : 'BoatLabs scoreboard', w: W, h: total, panel: false, bar: false, show: 'race', elements: els };
}
const TEMPLATES = {






  speed: ['Speed', () => ({ name: 'Speed', w: 96, h: 38, elements: [
    T(6, 5, '{kmh}', { bold: true, scale: 2 }), T(90, 5, 'KM/H', { align: 'right', color: 'muted' }),
    T(90, 16, 'TOP {top}', { align: 'right', color: 'dim' }), B(6, 30, 84, 3, 'speed', 150, { radius: 1 })] })],
  bigspeed: ['Big speed', () => ({ name: 'Big speed', w: 120, h: 46, radius: 6, elements: [
    T(60, 6, '{kmh}', { bold: true, scale: 3, align: 'center' }), T(60, 31, 'KM/H', { color: 'muted', align: 'center' }),
    B(8, 39, 104, 3, 'speed', 150, { radius: 1 })] })],
  speedpill: ['Speed pill', () => ({ name: 'Speed pill', w: 72, h: 16, panel: false, elements: [
    BTN(0, 0, 72, 16, '{kmh} km/h', { color: 'accent', alpha: 100, radius: 8, labelColor: '#111111' })] })],
  drift: ['Drift', () => ({ name: 'Drift', title: 'DRIFT', w: 100, h: 32, elements: [
    T(6, 19, '{drift}\u00b0', { bold: true }), B(36, 20, 58, 5, 'drift', 60, { radius: 2 })] })],
  level: ['Level', () => ({ name: 'Level', w: 64, h: 15, elements: [
    T(6, 4, 'LV', { color: 'muted' }), T(58, 4, '{level}', { bold: true, color: 'accent', align: 'right' })] })],
  inputs: ['Inputs (WASD buttons)', () => ({ name: 'Inputs', w: 62, h: 40, radius: 4, elements: [
    BTN(23, 4, 16, 15, 'W', { lit: 'forward' }), BTN(5, 21, 16, 15, 'A', { lit: 'left' }),
    BTN(23, 21, 16, 15, 'S', { lit: 'back' }), BTN(41, 21, 16, 15, 'D', { lit: 'right' })] })],
  stats: ['Session stats', () => ({ name: 'Session', title: 'SESSION', w: 104, h: 38, elements: [
    T(6, 17, 'G', { color: 'muted' }), T(48, 17, '{g}', { align: 'right' }),
    T(56, 17, 'TURN', { color: 'muted' }), T(98, 17, '{turn}', { align: 'right' }),
    T(6, 27, 'FPS', { color: 'muted' }), T(48, 27, '{fps}', { align: 'right' }),
    T(56, 27, 'PING', { color: 'muted' }), T(98, 27, '{ping}', { align: 'right' })] })],
  pills: ['FPS + ping pills', () => ({ name: 'FPS and ping', w: 92, h: 14, panel: false, show: 'always', elements: [
    BTN(0, 0, 44, 14, '{fps} FPS', { color: '#141419', alpha: 90, radius: 7, bold: false }),
    BTN(48, 0, 44, 14, '{ping} ms', { color: '#141419', alpha: 90, radius: 7, bold: false })] })],
  race: ['Race position + lap', () => ({ name: 'Race', title: '{event}', show: 'race', w: 112, h: 30, elements: [
    T(6, 18, 'POS', { color: 'muted' }), T(52, 18, '{pos}/{racers}', { align: 'right', bold: true, color: 'accent' }),
    T(60, 18, 'LAP', { color: 'muted' }), T(106, 18, '{lap}/{laps}', { align: 'right' })] })],
  nametag: ['Name tag', () => ({ name: 'Name tag', w: 90, h: 15, radius: 7, bar: false, show: 'always', elements: [
    T(45, 4, '{name}', { align: 'center', bold: true })] })],
  dash: ['Driving dash (speed, drift, G)', () => ({ name: 'Driving dash', w: 130, h: 44, radius: 5, elements: [
    T(6, 5, '{kmh}', { bold: true, scale: 2 }), T(124, 5, 'KM/H', { align: 'right', color: 'muted' }), T(124, 15, 'TOP {top}', { align: 'right', color: 'dim' }),
    T(6, 25, 'DRIFT {drift}\u00b0', { color: 'dim' }), T(124, 25, 'G {g}', { align: 'right', color: 'dim' }), B(6, 37, 118, 3, 'speed', 150, { radius: 1 })] })],
  mphspeed: ['Speed (mph)', () => ({ name: 'Speed mph', w: 96, h: 38, elements: [
    T(6, 5, '{mph}', { bold: true, scale: 2 }), T(90, 5, 'MPH', { align: 'right', color: 'muted' }), B(6, 30, 84, 3, 'speed', 150, { radius: 1 })] })],
  driftmeter: ['Drift meter (changes colour)', () => ({ name: 'Drift meter', title: 'DRIFT', w: 110, h: 32, elements: [
    T(6, 19, '{drift}\u00b0', { bold: true, code: ['if {drift} > 30:', '    color = "red"', 'elif {drift} > 15:', '    color = "yellow"'].join('\n') }),
    T(104, 19, '{driftside}', { align: 'right', color: 'accent', bold: true }), B(36, 21, 56, 4, 'drift', 45, { radius: 2 })] })],
  clock: ['Clock pill', () => ({ name: 'Clock', w: 44, h: 14, panel: false, show: 'always', elements: [
    BTN(0, 0, 44, 14, '{clock}', { color: '#141419', alpha: 90, radius: 7, bold: false })] })],
  statusbar: ['FPS, ping + clock bar', () => ({ name: 'Status bar', w: 140, h: 14, panel: false, show: 'always', elements: [
    BTN(0, 0, 44, 14, '{fps} FPS', { color: '#141419', alpha: 90, radius: 7, bold: false }), BTN(48, 0, 44, 14, '{ping} ms', { color: '#141419', alpha: 90, radius: 7, bold: false }),
    BTN(96, 0, 44, 14, '{clock}', { color: '#141419', alpha: 90, radius: 7, bold: false })] })],
  posbadge: ['Position badge (P3)', () => ({ name: 'Position badge', w: 36, h: 20, panel: false, show: 'race', elements: [
    BTN(0, 0, 36, 20, 'P{pos}', { color: 'accent', alpha: 100, radius: 4, labelColor: '#111111', scale: 1 })] })],
  racecard: ['Race card (pos, lap, gap)', () => ({ name: 'Race card', title: '{event}', show: 'race', w: 130, h: 46, elements: [
    T(6, 18, 'P{pos}', { bold: true, scale: 2, color: 'accent' }), T(36, 25, '/{racers}', { color: 'muted' }),
    T(124, 18, 'LAP {lap}/{laps}', { align: 'right' }), T(124, 30, '{gap}', { align: 'right', color: 'dim' })] })],
  gapdelta: ['Gap + delta (green = faster)', () => ({ name: 'Gap and delta', show: 'race', w: 110, h: 30, elements: [
    T(6, 6, 'GAP', { color: 'muted' }), T(104, 6, '{gap}', { align: 'right' }),
    T(6, 17, 'DELTA', { color: 'muted' }), T(104, 17, '{delta}', { align: 'right', bold: true, code: ['if "-" in {delta}:', '    color = "green"', 'elif "+" in {delta}:', '    color = "red"'].join('\n') })] })],
  tyre: ['Tyre + wear (flashes when low)', () => ({ name: 'Tyre', w: 64, h: 16, panel: false, show: 'race', elements: [
    BTN(0, 0, 64, 16, '{tyre}  {wear}%', { color: '#141419', alpha: 90, radius: 4, bold: true, code: ['if {wear} < 20 and {blink} == 1:', '    color = "red"'].join('\n') })] })],
  boost: ['DRS / attack pill (only when on)', () => ({ name: 'Boost', w: 40, h: 14, panel: false, show: 'race', elements: [
    BTN(0, 0, 40, 14, '{boost}', { color: 'accent', alpha: 100, radius: 7, labelColor: '#111111', code: ['if "DRS" in {boost}:', '    color = "green"', 'elif "ATK" in {boost}:', '    color = "purple"', 'else:', '    hide'].join('\n') })] })],
  keys: ['Held keys text (WASD)', () => ({ name: 'Keys text', w: 50, h: 15, radius: 7, bar: false, elements: [
    T(25, 4, '{keys}', { align: 'center', bold: true, color: 'accent' })] })]
};

function blank() { return { name: 'New module', w: 80, h: 30, elements: [T(6, 6, 'Text')] }; }
function tpl(id) { return norm(TEMPLATES[id][1]()); }
function normEl(e) {
  e = { ...e };
  if (e.type === 'rect') e = { ...e, type: 'box', radius: 0 };
  if (e.type === 'key') e = { ...e, type: 'button', lit: e.key };
  const D = { text: T(0, 0, ''), bar: B(0, 0, 10, 3, 'speed', 150), box: BOX(0, 0, 10, 10), button: BTN(0, 0, 16, 15, '') }[e.type] || T(0, 0, '');
  return Object.assign({}, D, e, { hidden: !!e.hidden, locked: !!e.locked });
}
function norm(m) {
  m = { ...m };
  if (m.panel === 'rounded') { m.panel = true; if (m.radius === undefined) m.radius = 3; }
  else if (m.panel === 'square') { m.panel = true; m.radius = 0; }
  else if (m.panel === 'none') m.panel = false;
  m = Object.assign({ name: 'Module', title: '', w: 80, h: 30, scale: 1, panel: true, radius: 3, corners: 'all', border: 0, borderColor: 'accent', bar: true, accent: '', show: 'boat', elements: [] }, m);
  m.elements = (m.elements || []).map(normEl);
  return m;
}
function fixProject(p) { p = p || {}; p.modules = (p.modules || []).map(norm); p.theme = Object.assign({ ...THEME_DEF }, p.theme); p.folder = p.folder || 'part1cle'; return p; }
const STARTER = ['dash', 'inputs', 'racecard', 'gapdelta', 'boost', 'statusbar'];
function starter() { return { theme: { ...THEME_DEF }, folder: 'part1cle', modules: STARTER.filter(k => TEMPLATES[k]).map(tpl) }; }

function load() { try { return JSON.parse(localStorage.getItem('pbh-maker')); } catch (e) { return null; } }
function save() { try { localStorage.setItem('pbh-maker', JSON.stringify(P)); } catch (e) { } }
let P = fixProject(load() || starter());
let cur = 0, sel = -1, clip = null;
const M = () => P.modules[cur];

// ================================================================== undo
let hist = [JSON.stringify(P)], hi = 0, commitT = 0;
function commit() { clearTimeout(commitT); const s = JSON.stringify(P); if (s === hist[hi]) return; hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 150) hist.shift(); hi = hist.length - 1; }
function restore(s) { P = fixProject(JSON.parse(s)); if (cur >= P.modules.length) cur = Math.max(0, P.modules.length - 1); if (!M() || sel >= M().elements.length) sel = -1; save(); renderAll(); }
function undo() { commit(); if (hi > 0) { hi--; restore(hist[hi]); } }
function redo() { if (hi < hist.length - 1) { hi++; restore(hist[hi]); } }
function changed(rebuild) { save(); clearTimeout(commitT); commitT = setTimeout(commit, 400); updateLua(); if (rebuild) renderSide(); renderList(); }

// ================================================================== colours
function themeOf(m) { const t = { ...P.theme }; if (m && m.accent) t.accent = m.accent; return t; }
function hex6(c, m = M()) { const t = themeOf(m); return THEME_KEYS.includes(c) ? t[c] : (c || '#ffffff'); }
function rgba(c, a = 100, m = M()) {
  const h = hex6(c, m).replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${Math.max(0, Math.min(100, a)) / 100})`;
}
function argb(c, a = 100, m = M()) {
  const h = hex6(c, m).replace('#', '').toUpperCase();
  return '0x' + Math.round(Math.max(0, Math.min(100, a)) * 2.55).toString(16).padStart(2, '0').toUpperCase() + h;
}
const slug = s => (s || 'module').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'module';

// ================================================================== shapes (same maths as the Lua)
function inset(row, h, r) {
  if (r <= 0) return 0;
  let i; if (row < r) i = row; else if (row >= h - r) i = h - 1 - row; else return 0;
  const d = r - i - 0.5; return r - Math.floor(Math.sqrt(r * r - d * d));
}
function shape(x, y, w, h, r, c, b, bc, corners) {
  w = Math.floor(w); h = Math.floor(h); if (w <= 0 || h <= 0) return;
  r = Math.max(0, Math.min(Math.floor(r || 0), Math.floor(w / 2), Math.floor(h / 2)));
  b = Math.max(0, Math.floor(b || 0));
  const cl = corners !== 'right', cr = corners !== 'left';
  if (!b) {
    if (!r) { rect(x, y, w, h, c); return; }
    for (let i = 0; i < r; i++) { const o = inset(i, h, r), l = cl ? o : 0, rr = cr ? o : 0; rect(x + l, y + i, w - l - rr, 1, c); rect(x + l, y + h - 1 - i, w - l - rr, 1, c); }
    rect(x, y + r, w, h - 2 * r, c); return;
  }
  const ir = Math.max(0, r - b), top = Math.max(r, b + ir);
  for (let row = 0; row < h; row++) {
    if (row >= top && row < h - top) continue;
    const o = inset(row, h, r), ol = cl ? o : 0, orr = cr ? o : 0;
    if (row < b || row >= h - b) { rect(x + ol, y + row, w - ol - orr, 1, bc); continue; }
    const ii = inset(row - b, h - 2 * b, ir), il = Math.max(ol, b + (cl ? ii : 0)), irr = Math.max(orr, b + (cr ? ii : 0));
    rect(x + ol, y + row, il - ol, 1, bc); rect(x + w - irr, y + row, irr - orr, 1, bc); rect(x + il, y + row, w - il - irr, 1, c);
  }
  rect(x, y + top, b, h - 2 * top, bc); rect(x + w - b, y + top, b, h - 2 * top, bc); rect(x + b, y + top, w - 2 * b, h - 2 * top, c);
}
function edgeOf(m) {
  const b = Math.floor(m.border || 0), r = Math.min(Math.floor(m.radius || 0), Math.floor(m.h / 2), Math.floor(m.w / 2));
  const top = m.corners !== 'right' ? Math.max(r, b) : b;
  return { x: b, y: top, h: m.h - 2 * top };
}
function labelY(e) { return e.y + Math.round((e.h - 7 * (e.scale || 1)) / 2); }

// ================================================================== preview
const cv = $('cv'), ctx = cv.getContext('2d');
let Z = 4, OX = 0, OY = 0, t0 = performance.now(), guides = [], drag = null;
function rect(x, y, w, h, c) { if (w <= 0 || h <= 0) return; ctx.fillStyle = c; ctx.fillRect(OX + x * Z, OY + y * Z, w * Z, h * Z); }
function demo() {
  const v = {}; for (const k in VALUES) v[k] = VALUES[k][1];
  if ($('live').checked) {
    const t = (performance.now() - t0) / 1000;
    v.kmh = Math.round(80 + 45 * Math.sin(t * 0.7)); v.mph = Math.round(v.kmh / 1.609); v.ms = (v.kmh / 3.6).toFixed(1);
    v.drift = Math.round(Math.abs(30 * Math.sin(t * 1.1))); v.g = Math.abs(1.6 * Math.sin(t * 1.3)).toFixed(1); v.turn = Math.round(Math.abs(90 * Math.sin(t * 0.9)));
  }
  v.speed = v.kmh; return v;
}
const fill = (s, v) => String(s).replace(/\{([\w:]+)\}/g, (a, k) => (k in v ? v[k] : a));
function font(sc, bold) { return `${bold ? 'bold ' : ''}${Math.max(1, Math.round(8 * Z * sc))}px "Minecraft","Minecraftia",Consolas,monospace`; }
function text(s, x, y, c, sc, bold, align, shadow) {
  if (MCF.ready) {
    const u = Z * sc, w = mcWidth(s, bold) * sc;
    const x0 = align === 'right' ? x - w : align === 'center' ? x - Math.floor(w / 2) : x;
    if (shadow) mcRun(ctx, s, OX + (x0 + sc) * Z, OY + (y + sc) * Z, u, mcShadow(c), bold);
    mcRun(ctx, s, OX + x0 * Z, OY + y * Z, u, c, bold);
    return;
  }
  ctx.font = font(sc, bold); ctx.textBaseline = 'top'; ctx.textAlign = align === 'right' ? 'right' : align === 'center' ? 'center' : 'left';
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(s, OX + (x + sc) * Z, OY + (y + sc) * Z); }
  ctx.fillStyle = c; ctx.fillText(s, OX + x * Z, OY + y * Z);
}
function box(e, v) {
  if (e.type !== 'text') return { x: e.x, y: e.y, w: e.w, h: e.h };
  ctx.font = font(e.scale || 1, e.bold);
  const w = MCF.ready ? mcWidth(fill(e.text, v), e.bold) * (e.scale || 1) : ctx.measureText(fill(e.text, v)).width / Z, h = 8 * (e.scale || 1);
  return { x: e.align === 'right' ? e.x - w : e.align === 'center' ? e.x - w / 2 : e.x, y: e.y, w, h };
}
function drawEl(e, m, v, pressed) {
  if (e.type === 'text') text(fill(e.text, v), e.x, e.y, rgba(e.color, 100, m), e.scale || 1, e.bold, e.align, e.shadow);
  else if (e.type === 'box') shape(e.x, e.y, e.w, e.h, e.radius, rgba(e.color, e.alpha, m), e.border, rgba(e.borderColor, e.borderAlpha, m), e.corners);
  else if (e.type === 'bar') {
    shape(e.x, e.y, e.w, e.h, e.radius, rgba(e.track, e.trackAlpha, m), 0, null, 'all');
    const val = parseFloat(v[(BARS[e.value] || BARS.speed)[2]]) || 0, f = Math.max(0, Math.min(1, val / (e.max || 1)));
    shape(e.x, e.y, Math.floor(e.w * f + 0.5), e.h, e.radius, rgba(e.color, 100, m), 0, null, 'all');
  } else if (e.type === 'button') {
    const lit = pressed && e.lit !== 'none';
    shape(e.x, e.y, e.w, e.h, e.radius, lit ? rgba(e.litColor, 100, m) : rgba(e.color, e.alpha, m), e.border, rgba(e.borderColor, e.borderAlpha, m), e.corners);
    text(fill(e.label, v), e.x + Math.floor(e.w / 2), labelY(e), lit ? rgba(e.litLabel, 100, m) : rgba(e.labelColor, 100, m), e.scale || 1, e.bold, 'center', false);
  }
}
function handle(x, y, c) { ctx.fillStyle = c; ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.fillRect(OX + x * Z - 4, OY + y * Z - 4, 9, 9); ctx.strokeRect(OX + x * Z - 4.5, OY + y * Z - 4.5, 10, 10); }
function draw() {
  const m = M(); if (!m) { ctx.clearRect(0, 0, cv.width, cv.height); return; }
  Z = (+$('zoom').value) * (m.scale || 1);
  const pad = 16, W = Math.round((m.w + pad * 2) * Z), H = Math.round((m.h + pad * 2) * Z);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  OX = pad * Z; OY = pad * Z;
  ctx.clearRect(0, 0, W, H);
  const v = demo(), pressed = $('press').checked;
  if (m.panel) {
    shape(0, 0, m.w, m.h, m.radius, rgba(P.theme.surface, P.theme.alpha, m), m.border, rgba(m.borderColor, 100, m), m.corners);
    if (m.bar) { const e = edgeOf(m); rect(e.x, e.y, 2, e.h, rgba('accent', 100, m)); }
  }
  if (m.title) { text(fill(m.title, v), PAD, 3, rgba('accent', 100, m), 1, true, 'left', false); rect(2, 13, m.w - 4, 1, 'rgba(255,255,255,.2)'); }
  m.elements.forEach(e => { if (!e.hidden) drawEl(e, m, v, pressed); });
  ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.3)';
  ctx.strokeRect(OX - .5, OY - .5, m.w * Z + 1, m.h * Z + 1);
  ctx.setLineDash([]);
  handle(m.w, m.h, '#ffffff');
  ctx.strokeStyle = themeOf(m).accent; ctx.lineWidth = 1;
  guides.forEach(g => { ctx.beginPath(); if (g.x !== undefined) { ctx.moveTo(OX + g.x * Z + .5, 0); ctx.lineTo(OX + g.x * Z + .5, H); } else { ctx.moveTo(0, OY + g.y * Z + .5); ctx.lineTo(W, OY + g.y * Z + .5); } ctx.stroke(); });
  const e = m.elements[sel];
  if (e) {
    const b = box(e, v);
    ctx.strokeStyle = e.locked ? '#ff8a8a' : themeOf(m).accent; ctx.lineWidth = 2;
    ctx.strokeRect(OX + b.x * Z - 2, OY + b.y * Z - 2, b.w * Z + 4, b.h * Z + 4);
    if (!e.locked) handle(b.x + b.w, b.y + b.h, themeOf(m).accent);
  }
}

// ================================================================== mouse
function pos(ev) { const r = cv.getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top; return { sx, sy, mx: (sx - OX) / Z, my: (sy - OY) / Z }; }
const near = (p, x, y) => Math.abs(p.sx - (OX + x * Z)) <= 7 && Math.abs(p.sy - (OY + y * Z)) <= 7;
function hitTest(p, v) {
  const m = M();
  for (let i = m.elements.length - 1; i >= 0; i--) {
    const e = m.elements[i]; if (e.hidden) continue;
    const b = box(e, v);
    if (p.mx >= b.x - 1 && p.mx <= b.x + b.w + 1 && p.my >= b.y - 1 && p.my <= b.y + b.h + 1) return i;
  }
  return -1;
}
function onSelHandle(p, v) { const e = M().elements[sel]; if (!e || e.locked) return false; const b = box(e, v); return near(p, b.x + b.w, b.y + b.h); }
cv.addEventListener('mousedown', ev => {
  const m = M(); if (!m) return;
  const p = pos(ev), v = demo();
  if (onSelHandle(p, v)) { const e = m.elements[sel]; drag = { mode: 'size', e, b: box(e, v) }; return; }
  if (near(p, m.w, m.h)) { drag = { mode: 'mod' }; return; }
  const hit = hitTest(p, v);
  if (hit !== sel) { sel = hit; renderSide(); }
  if (hit >= 0 && !m.elements[hit].locked) { const t = m.elements[hit]; drag = { mode: 'move', e: t, dx: p.mx - t.x, dy: p.my - t.y }; }
});
cv.addEventListener('dblclick', () => { const f = $('f_text'); if (f) { f.focus(); f.select(); } });
window.addEventListener('mousemove', ev => {
  const m = M(); if (!m) return;
  const p = pos(ev);
  if (!drag) {
    const v = demo();
    cv.style.cursor = onSelHandle(p, v) || near(p, m.w, m.h) ? 'nwse-resize' : hitTest(p, v) >= 0 ? 'move' : 'default';
    return;
  }
  const snap = $('snap').checked && !ev.altKey;
  guides = [];
  if (drag.mode === 'mod') { m.w = Math.max(8, Math.round(p.mx)); m.h = Math.max(8, Math.round(p.my)); return; }
  const e = drag.e;
  if (drag.mode === 'size') {
    if (e.type === 'text') e.scale = Math.max(0.5, Math.round((p.my - drag.b.y) / 8 * 4) / 4);
    else {
      e.w = Math.max(1, Math.round(p.mx - e.x)); e.h = Math.max(1, Math.round(p.my - e.y));
      if (ev.shiftKey) e.h = e.w;
      if (snap) {
        if (Math.abs(e.x + e.w - (m.w - PAD)) <= 2) { e.w = m.w - PAD - e.x; guides.push({ x: m.w - PAD }); }
        if (Math.abs(e.y + e.h - (m.h - 3)) <= 2) { e.h = m.h - 3 - e.y; guides.push({ y: m.h - 3 }); }
      }
    }
    return;
  }
  e.x = Math.round(p.mx - drag.dx); e.y = Math.round(p.my - drag.dy);
  if (snap) {
    const v = demo(), b = box(e, v);
    const others = m.elements.filter(o => o !== e && !o.hidden).map(o => box(o, v));
    const snapAxis = (edges, targets, axis) => {
      let best = null;
      edges.forEach(ed => targets.forEach(t => { const d = t - ed; if (Math.abs(d) <= 2 && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, t }; }));
      if (best) { e[axis] += Math.round(best.d); guides.push({ [axis]: best.t }); }
    };
    snapAxis([b.x, b.x + b.w / 2, b.x + b.w], [0, PAD, m.w / 2, m.w - PAD, m.w, ...others.flatMap(o => [o.x, o.x + o.w])], 'x');
    snapAxis([b.y, b.y + b.h / 2, b.y + b.h], [0, 3, m.h / 2, m.h - 3, m.h, ...others.flatMap(o => [o.y, o.y + o.h])], 'y');
  }
});
window.addEventListener('mouseup', () => { if (drag) { drag = null; guides = []; changed(true); } });

// ================================================================== keyboard
window.addEventListener('keydown', ev => {
  const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
  const ctrl = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if (ctrl && k === 'z' && !typing) { ev.preventDefault(); if (ev.shiftKey) redo(); else undo(); return; }
  if (ctrl && k === 'y' && !typing) { ev.preventDefault(); redo(); return; }
  if (typing || !M()) return;
  if (ctrl && k === 'v' && clip) { ev.preventDefault(); const d = JSON.parse(clip); d.x += 2; d.y += 2; addEl(d); return; }
  const e = M().elements[sel]; if (!e) return;
  if (ctrl && k === 'c') { clip = JSON.stringify(e); return; }
  if (ctrl && k === 'd') { ev.preventDefault(); dupEl(); return; }
  if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); delEl(); return; }
  if (ev.key === 'Escape') { sel = -1; renderSide(); return; }
  if (e.locked) return;
  const d = ev.shiftKey ? 5 : 1;
  if (ev.key === 'ArrowLeft') e.x -= d; else if (ev.key === 'ArrowRight') e.x += d;
  else if (ev.key === 'ArrowUp') e.y -= d; else if (ev.key === 'ArrowDown') e.y += d; else return;
  ev.preventDefault(); changed(true);
});

// ================================================================== UI helpers
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'on') for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
    else if (k === 'style') e.style.cssText = attrs[k];
    else e[k] = attrs[k];
  }
  kids.flat().forEach(c => { if (c !== null && c !== undefined) e.append(c instanceof Node ? c : document.createTextNode(c)); });
  return e;
}
function input(o, k, type, opt = {}) {
  let inp;
  if (type === 'select') { inp = h('select'); opt.options.forEach(([v, t]) => inp.append(h('option', { value: v }, t))); inp.value = o[k]; }
  else if (type === 'check') inp = h('input', { type: 'checkbox', checked: !!o[k] });
  else { inp = h('input', { type }); if (opt.min !== undefined) inp.min = opt.min; inp.value = o[k] ?? ''; }
  if (opt.id) inp.id = opt.id;
  inp.addEventListener(type === 'check' || type === 'select' ? 'change' : 'input', () => {
    let v = type === 'check' ? inp.checked : inp.value; if (type === 'number') v = parseFloat(v) || 0;
    o[k] = v; changed(opt.rebuild);
  });
  return inp;
}
const fld = (label, o, k, type = 'text', opt = {}) => h('label', {}, label, input(o, k, type, opt));
function fldR(label, o, k, min, max, step) {
  const r = h('input', { type: 'range' }); r.min = min; r.max = max; r.step = step; r.value = o[k]; r.style.width = '100px';
  const n = h('input', { type: 'number' }); n.min = min; n.step = step; n.value = o[k]; n.style.width = '58px';
  r.oninput = () => { o[k] = parseFloat(r.value); n.value = r.value; changed(); };
  n.oninput = () => { o[k] = parseFloat(n.value) || 0; r.value = n.value; changed(); };
  return h('label', {}, label, h('span', { className: 'row' }, r, n));
}
function colFld(label, o, k) {
  const s = h('select', { style: 'width:110px' });
  [['ink', 'Text'], ['dim', 'Dim text'], ['muted', 'Muted text'], ['accent', 'Accent'], ['custom', 'Custom...']].forEach(([v, t]) => s.append(h('option', { value: v }, t)));
  const custom = String(o[k] || '').startsWith('#');
  const pick = h('input', { type: 'color', value: custom ? o[k] : hex6(o[k]) });
  s.value = custom ? 'custom' : o[k];
  s.onchange = () => { o[k] = s.value === 'custom' ? pick.value : s.value; if (s.value !== 'custom') pick.value = hex6(s.value); changed(); };
  pick.oninput = () => { o[k] = pick.value; s.value = 'custom'; changed(); };
  return h('label', {}, label, h('span', { className: 'row' }, s, pick));
}
const OPEN = { parts: true, part: true, module: false, colours: false, values: false };
function sect(key, title, ...kids) { const d = h('details', { open: OPEN[key] }, h('summary', {}, title), ...kids); d.addEventListener('toggle', () => { OPEN[key] = d.open; }); return d; }
const btn = (t, f, cls = 'sm') => h('button', { className: cls, on: { click: f } }, t);

// ================================================================== panels
function renderList() {
  const L = $('mods'); L.innerHTML = '';
  P.modules.forEach((m, i) => L.append(h('div', { className: i === cur ? 'on' : '', on: { click: () => { cur = i; sel = -1; renderAll(); } } }, m.name, h('small', {}, slug(m.name) + '.lua'))));
  if (document.activeElement !== $('folder')) $('folder').value = P.folder;
}
function elLabel(e) {
  if (e.type === 'text') return e.text || '(empty text)';
  if (e.type === 'button') return (e.label || 'Button') + (e.lit !== 'none' ? '  \u2022 ' + e.lit : '');
  if (e.type === 'bar') return (BARS[e.value] || BARS.speed)[0];
  return e.w + ' x ' + e.h;
}
function partCard(m, e) {
  const xi = input(e, 'x', 'number'), yi = input(e, 'y', 'number');
  xi.style.width = yi.style.width = '64px';
  const k = [
    h('div', { className: 'row' }, h('span', { className: 'hint' }, 'X'), xi, h('span', { className: 'hint' }, 'Y'), yi),
    h('div', { className: 'row', style: 'margin:6px 0' },
      btn('Centre across', () => { const b = box(e, demo()); e.x += Math.round(m.w / 2 - (b.x + b.w / 2)); changed(true); }),
      btn('Centre down', () => { const b = box(e, demo()); e.y += Math.round(m.h / 2 - (b.y + b.h / 2)); changed(true); }))];
  if (e.type === 'text') {
    k.push(fld('Text', e, 'text', 'text', { id: 'f_text' }), colFld('Colour', e, 'color'), fldR('Size', e, 'scale', 0.5, 4, 0.25),
      h('div', { className: 'row' }, h('span', { className: 'hint' }, 'Quick size'), ...[['S', 1], ['M', 1.5], ['L', 2], ['XL', 3]].map(([t, s]) => btn(t, () => { e.scale = s; changed(true); }))),
      fld('Line up', e, 'align', 'select', { options: [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']] }),
      fld('Bold', e, 'bold', 'check'), fld('Shadow', e, 'shadow', 'check'));
  } else {
    k.push(fldR('Width', e, 'w', 1, 200, 1), fldR('Height', e, 'h', 1, 100, 1));
    if (e.type === 'button') k.push(fld('Label', e, 'label', 'text', { id: 'f_text' }), colFld('Label colour', e, 'labelColor'), fldR('Label size', e, 'scale', 0.5, 3, 0.25), fld('Bold label', e, 'bold', 'check'));
    if (e.type === 'bar') k.push(fld('Fills with', e, 'value', 'select', { options: Object.entries(BARS).map(([a, b]) => [a, b[0]]), rebuild: true }),
      fld('Full at', e, 'max', 'number', { min: 1 }), colFld('Fill colour', e, 'color'), colFld('Track colour', e, 'track'), fldR('Track opacity %', e, 'trackAlpha', 0, 100, 1));
    else k.push(colFld('Colour', e, 'color'), fldR('Opacity %', e, 'alpha', 0, 100, 1));
    k.push(fldR('Roundness', e, 'radius', 0, 12, 1),
      h('div', { className: 'row' }, h('span', { className: 'hint' }, 'Shape'),
        btn('Square', () => { e.radius = 0; changed(true); }), btn('Soft', () => { e.radius = 2; changed(true); }),
        btn('Round', () => { e.radius = 4; changed(true); }), btn('Pill', () => { e.radius = Math.ceil(Math.min(e.w, e.h) / 2); changed(true); })));
    if (e.type !== 'bar') k.push(fld('Round which', e, 'corners', 'select', { options: CORNERS }), fldR('Outline', e, 'border', 0, 4, 1), colFld('Outline colour', e, 'borderColor'), fldR('Outline opacity %', e, 'borderAlpha', 0, 100, 1));
    if (e.type === 'button') k.push(fld('Lights up on', e, 'lit', 'select', { options: LIT, rebuild: true }), colFld('Lit colour', e, 'litColor'), colFld('Lit label', e, 'litLabel'));
  }
  k.push(h('div', { className: 'row', style: 'margin-top:8px' }, btn('Duplicate', dupEl), btn('Send back', () => moveEl(-1)), btn('Bring front', () => moveEl(1)), h('button', { className: 'sm bad', on: { click: delEl } }, 'Delete')));
  return sect('part', 'Selected: ' + TYPE_NAME[e.type], ...k);
}
function renderSide() {
  const S = $('side'); S.innerHTML = '';
  const m = M(); if (!m) { S.append(h('div', { className: 'hint' }, 'Add a module on the left to get started.')); return; }
  const list = h('div', { className: 'els' });
  m.elements.forEach((e, i) => list.append(h('div', { className: (i === sel ? 'on ' : '') + (e.hidden ? 'hid' : ''), on: { click: () => { sel = i; renderSide(); } } },
    h('small', {}, TYPE_NAME[e.type]), h('span', { className: 'n' }, elLabel(e)),
    h('button', { title: 'Show or hide', on: { click: ev => { ev.stopPropagation(); e.hidden = !e.hidden; changed(true); } } }, e.hidden ? 'show' : 'hide'),
    h('button', { title: 'Lock so it cannot be dragged', className: e.locked ? 'on' : '', on: { click: ev => { ev.stopPropagation(); e.locked = !e.locked; changed(true); } } }, e.locked ? 'locked' : 'lock'))));
  S.append(sect('parts', 'Parts', m.elements.length ? list : h('div', { className: 'hint' }, 'No parts yet.'),
    h('div', { className: 'add' },
      btn('+ Text', () => addEl(T(PAD, 6, 'Text'))),
      btn('+ Button', () => addEl(BTN(PAD, 6, 40, 14, 'Button'))),
      btn('+ Box', () => addEl(BOX(PAD, 6, 30, 14))),
      btn('+ Bar', () => addEl(B(PAD, Math.max(0, m.h - 6), Math.max(4, m.w - PAD * 2), 3, 'speed', 150))))));
  const e = m.elements[sel];
  if (e) S.append(partCard(m, e));
  const own = h('input', { type: 'checkbox', checked: !!m.accent });
  const pick = h('input', { type: 'color', value: m.accent || P.theme.accent });
  own.onchange = () => { m.accent = own.checked ? pick.value : ''; changed(); };
  pick.oninput = () => { m.accent = pick.value; own.checked = true; changed(); };
  S.append(sect('module', 'Module settings',
    fld('Name', m, 'name'), fldR('Width', m, 'w', 8, 300, 1), fldR('Height', m, 'h', 8, 200, 1),
    fldR('Scale in game', m, 'scale', 0.5, 3, 0.25),
    fld('Background panel', m, 'panel', 'check'), fldR('Panel roundness', m, 'radius', 0, 12, 1),
    fld('Round which', m, 'corners', 'select', { options: CORNERS }), fldR('Panel outline', m, 'border', 0, 4, 1), colFld('Outline colour', m, 'borderColor'),
    fld('Accent edge', m, 'bar', 'check'), fld('Header text', m, 'title'),
    fld('When shown', m, 'show', 'select', { options: [['boat', 'In a boat'], ['always', 'Always'], ['race', 'Only in a race']] }),
    h('label', {}, 'Own accent colour', h('span', { className: 'row' }, own, pick))));
  const th = P.theme;
  S.append(sect('colours', 'Colours (every module)',
    h('div', { className: 'row' }, ...PRESETS.map(([n, c]) => h('button', { className: 'sw', title: n, style: 'background:' + c, on: { click: () => { th.accent = c; changed(true); } } }))),
    fld('Accent', th, 'accent', 'color'), fld('Panel colour', th, 'surface', 'color'), fldR('Panel opacity %', th, 'alpha', 0, 100, 1),
    fld('Text', th, 'ink', 'color'), fld('Dim text', th, 'dim', 'color'), fld('Muted text', th, 'muted', 'color'),
    btn('Reset to BoatLabs colours', () => { P.theme = { ...THEME_DEF }; changed(true); })));
  S.append(sect('values', 'Live values', h('div', { className: 'hint' }, 'Click one to add it to the selected text or button.'),
    h('div', { className: 'hint' }, ...Object.entries(VALUES).flatMap(([key, v]) => [h('code', { className: 'ins', on: { click: () => insertValue(key) } }, '{' + key + '}'), ' ' + v[0], h('br')]))));
}
function insertValue(k) {
  const e = M().elements[sel]; if (!e) return;
  if (e.type === 'text') e.text += '{' + k + '}'; else if (e.type === 'button') e.label += '{' + k + '}'; else return;
  changed(true);
}
function addEl(e) { M().elements.push(normEl(e)); sel = M().elements.length - 1; changed(true); }
function dupEl() { const e = M().elements[sel]; if (!e) return; const d = JSON.parse(JSON.stringify(e)); d.x += 3; d.y += 3; d.locked = false; addEl(d); }
function delEl() { if (sel < 0) return; M().elements.splice(sel, 1); sel = -1; changed(true); }
function moveEl(d) { const a = M().elements, j = sel + d; if (j < 0 || j >= a.length) return; [a[sel], a[j]] = [a[j], a[sel]]; sel = j; changed(true); }
function addModule(m) { P.modules.push(norm(m)); cur = P.modules.length - 1; sel = -1; changed(true); }
function dupModule() { if (!M()) return; const d = JSON.parse(JSON.stringify(M())); d.name += ' copy'; addModule(d); }
function delModule() { if (!M() || !confirm('Delete "' + M().name + '"?')) return; P.modules.splice(cur, 1); cur = Math.max(0, cur - 1); sel = -1; changed(true); }
function renderAll() { renderList(); renderSide(); updateLua(); }

// ================================================================== start
Object.entries(TEMPLATES).forEach(([k, v]) => $('tplSel').append(h('option', { value: k }, v[0])));
$('folder').addEventListener('input', () => { P.folder = $('folder').value; save(); });
renderAll();
(function loop() { try { draw(); } catch (err) { console.error(err); } requestAnimationFrame(loop); })();
