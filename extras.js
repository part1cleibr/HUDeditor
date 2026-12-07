// part1cle HUD maker extras: every value, your own values, block rules, BoatLabs time trial board.
// Loaded after editor.js and replaces a few of its functions.

// ================================================================ every value
// key: [what it is, preview value, Lua that works it out, group]
const GROUPS = ['Speed and movement', 'Keys', 'Player and game', 'Race', 'Time trial'];
const VARS = {
  kmh: ['Speed km/h', 87, 'math.floor((speed or 0) * 3.6 + 0.5)', 0],
  speed: ['Speed km/h (same as kmh)', 87, 'math.floor((speed or 0) * 3.6 + 0.5)', 0],
  mph: ['Speed mph', 54, 'math.floor((speed or 0) * 2.237 + 0.5)', 0],
  ms: ['Speed m/s (blocks per second)', 24.2, 'string.format("%.1f", speed or 0)', 0],
  knots: ['Speed knots', 47, 'math.floor((speed or 0) * 1.944 + 0.5)', 0],
  hkmh: ['Flat speed km/h (ignores up/down)', 86, 'math.floor((horizontalSpeed or 0) * 3.6 + 0.5)', 0],
  top: ['Top speed this session km/h', 132, 'math.floor(PBH_TOP + 0.5)', 0],
  drift: ['Drift angle (always positive)', 14, 'math.floor(math.abs(driftAngle or 0) + 0.5)', 0],
  driftraw: ['Drift angle with + / - side', -14, 'math.floor((driftAngle or 0) + 0.5)', 0],
  driftside: ['Drift side L or R', 'L', '((driftAngle or 0) < -1 and "L") or ((driftAngle or 0) > 1 and "R") or ""', 0],
  g: ['G-force', 1.3, 'string.format("%.1f", math.abs(gForce or 0))', 0],
  turn: ['Turn rate (always positive)', 42, 'math.floor(math.abs(angularVelocity or 0) + 0.5)', 0],
  turnraw: ['Turn rate with + / - side', -42, 'math.floor((angularVelocity or 0) + 0.5)', 0],
  ground: ['On the ground / ice (1 or 0)', 1, 'YN(isOnGround)', 0],
  wall: ['Touching a wall (1 or 0)', 0, 'YN(horizontalCollision)', 0],
  inboat: ['In a boat (1 or 0)', 1, 'YN(isInBoat)', 0],
  w: ['Holding forward (1 or 0)', 0, 'YN(pressingForward)', 1],
  a: ['Holding left (1 or 0)', 0, 'YN(pressingLeft)', 1],
  s: ['Holding back (1 or 0)', 0, 'YN(pressingBack)', 1],
  d: ['Holding right (1 or 0)', 0, 'YN(pressingRight)', 1],
  keys: ['Held keys as text, like WA', '', '(pressingForward and "W" or "") .. (pressingLeft and "A" or "") .. (pressingBack and "S" or "") .. (pressingRight and "D" or "")', 1],
  name: ['Your name', 'part1cle', 'playerName or ""', 2],
  level: ['XP level', 57, 'xpLevel or 0', 2],
  fps: ['FPS', 144, 'math.floor(fps or 0)', 2],
  ping: ['Ping ms', 23, 'math.floor(ping or 0)', 2],
  clock: ['Real time HH:MM', '17:51', 'os.date("%H:%M")', 2],
  msg: ['Action bar message', '', 'overlayMessage or ""', 2],
  editor: ['In the bb editor (1 or 0)', 0, 'YN(editorMode)', 2],
  event: ['Event / board title', 'Harbour GP', 'ex.main_title or ""', 3],
  sub: ['Board subtitle', 'Heat 2', 'ex.sub_title or ""', 3],
  pos: ['Your position', 3, 'me.position or "-"', 3],
  racers: ['Drivers on the board', 8, 'n > 0 and n or "-"', 3],
  lap: ['Lap you are on', 3, 'ex.total_laps and math.min((me.laps or 0) + 1, ex.total_laps) or "-"', 3],
  laps: ['Total laps', 5, 'ex.total_laps or "-"', 3],
  lapsdone: ['Laps finished', 2, 'me.laps or 0', 3],
  pitsdone: ['Pit stops done', 1, 'me.pits or 0', 3],
  pits: ['Pit stops needed', 2, 'ex.total_pits or 0', 3],
  gap: ['Gap to the leader', '+1.204', 'me.time_diff_from_first_ms and ("+" .. GP(me.time_diff_from_first_ms)) or "-"', 3],
  delta: ['This lap vs your best (- is faster)', '-0.312', '(me.improvement and me.improvement ~= 0) and ((me.improvement < 0 and "-" or "+") .. GP(me.improvement)) or ""', 3],
  best: ['Your best lap', '1:02.345', 'TM(me.tt_time)', 3],
  fl: ['Fastest lap of the race', '1:01.987', 'TM(fl)', 3],
  status: ['Your status: DNF OUT PIT GHO RDY FIN', '', '(me.dnf and "DNF") or (me.offline and "OUT") or (me.in_pit and "PIT") or (me.ghosted and "GHO") or (me.ready and "RDY") or (me.finished and "FIN") or ""', 3],
  boost: ['Boost on: DRS or ATK', '', '(me.drs_state == "ON" and "DRS") or (me.attack_mode == "ON" and "ATK") or ""', 3],
  drs: ['DRS state (NONE READY ON)', 'READY', 'me.drs_state or ""', 3],
  attack: ['Attack mode (NONE READY ON)', 'NONE', 'me.attack_mode or ""', 3],
  tyre: ['Tyre letter S M H I W', 'M', '({ SOFT = "S", MEDIUM = "M", HARD = "H", INTERMEDIATE = "I", WET = "W" })[me.paddle_type or ""] or ""', 3],
  tyrename: ['Tyre name', 'MEDIUM', 'me.paddle_type or ""', 3],
  wear: ['Tyre left %', 64, 'me.paddle_durability and math.floor(me.paddle_durability * 100 + 0.5) or ""', 3],
  points: ['Event points', 18, 'me.event_points or 0', 3],
  weather: ['Weather', 'CLOUDY_SUN', 'ex.weather or ""', 3],
  rain: ['Water level', 0, 'math.floor(ex.rain or 0)', 3],
  qual: ['Qualifying (1 or 0)', 0, 'YN(ex.is_qualification)', 3],
  racing: ['In a race (1 or 0)', 1, 'YN(ex.total_laps ~= nil and me.position ~= nil)', 3],
  pb: ['Your best time', '1:00.733', 'TM(me.tt_time)', 4],
  cp: ['Checkpoints passed', 9, 'me.checkpoints or 0', 4],
  cps: ['Checkpoints in the track', 14, 'ex.total_checkpoints or 0', 4],
  attempts: ['Attempts', 112, 'ex.attempts or 0', 4],
  finishes: ['Finished runs', 38, 'ex.completions or 0', 4],
  timespent: ['Time spent on the track', '2:41:07.330', 'TM(ex.time_spent_ms)', 4],
  toppct: ['Top % of players', 12, 'ex.position_percentage and math.floor(ex.position_percentage + 0.5) or ""', 4],
  medal: ['Medal you hold', 'gold', 'MEDAL(false) or ""', 4],
  nextmedal: ['Next medal', 'diamond', 'MEDAL(true) or ""', 4],
  togo: ['Time to find for the next medal', '0.412', '(function() local k = MEDAL(true) if not k then return "" end return GP(me.tt_time - ex[k .. "_medal_time"]) end)()', 4],
  bronze: ['Bronze medal time', '1:05.000', 'TM(ex.bronze_medal_time)', 4],
  silver: ['Silver medal time', '1:03.000', 'TM(ex.silver_medal_time)', 4],
  gold: ['Gold medal time', '1:01.500', 'TM(ex.gold_medal_time)', 4],
  diamond: ['Diamond medal time', '1:00.321', 'TM(ex.diamond_medal_time)', 4],
  netherite: ['Netherite medal time', '59.400', 'TM(ex.netherite_medal_time)', 4],
  tt: ['In a time trial (1 or 0)', 0, 'YN(ex.attempts ~= nil)', 4]
};
const TIMING = Object.keys(VARS).filter(k => VARS[k][3] >= 3);

const LUA_PRE = `local ts = timingSystemScoreboard
local ex, rows = {}, {}
if type(ts) == "table" then
    if type(ts.extra) == "table" then ex = ts.extra end
    if type(ts.rows) == "table" then rows = ts.rows end
end
local me, n, fl = nil, 0, nil
for _, r in pairs(rows) do
    n = n + 1
    if r.player_name == playerName then me = r end
    if r.fastest_lap then fl = r.tt_time end
end
me = me or {}
local function TM(ms)
    if type(ms) ~= "number" or ms <= 0 then return "-" end
    ms = math.floor(ms)
    local s = math.floor(ms / 1000)
    local h, m = math.floor(s / 3600), math.floor((s % 3600) / 60)
    if h > 0 then return string.format("%d:%02d:%02d.%03d", h, m, s % 60, ms % 1000) end
    if m > 0 then return string.format("%d:%02d.%03d", m, s % 60, ms % 1000) end
    return string.format("%d.%03d", s % 60, ms % 1000)
end
local function GP(ms)
    if type(ms) ~= "number" then return "-" end
    local s = math.abs(ms) / 1000
    if s < 60 then return string.format("%.3f", s) end
    local m = math.floor(s / 60)
    return string.format("%d:%06.3f", m, s - m * 60)
end
local function YN(b) if b then return "1" end return "0" end
local MEDALS = { "bronze", "silver", "gold", "diamond", "netherite" }
local function MEDAL(nextOne)
    local t = me.tt_time
    if type(t) ~= "number" or t <= 0 then return nil end
    local held, nx = nil, nil
    for _, k in ipairs(MEDALS) do
        local mt = ex[k .. "_medal_time"]
        if mt then
            if t <= mt then held = k elseif not nx then nx = k end
        end
    end
    if nextOne then return nx end
    return held
end
local function SET(k, f)
    local ok, r = pcall(f)
    if ok and r ~= nil then V[k] = tostring(r) else V[k] = "" end
end`;

// ================================================================ your own values
const CALC = [['+', 'add'], ['-', 'take away'], ['*', 'times'], ['/', 'divide by'], ['%', 'remainder after dividing by'], ['min', 'no more than'], ['max', 'no less than'], ['abs', 'make positive']];
function customJS(c, v) {
  if (c.mode === 'lua') return c.demo ?? '';
  let x = parseFloat(v[c.from]) || 0;
  (c.ops || []).forEach(o => {
    const k = +o.n || 0;
    if (o.op === '+') x += k; else if (o.op === '-') x -= k; else if (o.op === '*') x *= k;
    else if (o.op === '/') { if (k) x /= k; } else if (o.op === '%') { if (k) x %= k; }
    else if (o.op === 'min') x = Math.min(x, k); else if (o.op === 'max') x = Math.max(x, k); else if (o.op === 'abs') x = Math.abs(x);
  });
  const d = Math.max(0, Math.min(4, Math.round(+c.dec || 0)));
  return d ? x.toFixed(d) : String(Math.floor(x + 0.5));
}
function customLua(c) {
  if (!c.key) return '';
  if (c.mode === 'lua') return `SET(${ls(c.key)}, function() return (${(c.lua || '""').trim()}) end)`;
  const s = [`local x = tonumber(V[${ls(c.from || 'kmh')}]) or 0`];
  (c.ops || []).forEach(o => {
    const k = num(o.n);
    const line = { '+': `x = x + (${k})`, '-': `x = x - (${k})`, '*': `x = x * (${k})`, '/': `if ${k} ~= 0 then x = x / (${k}) end`, '%': `if ${k} ~= 0 then x = x % (${k}) end`, min: `x = math.min(x, ${k})`, max: `x = math.max(x, ${k})`, abs: 'x = math.abs(x)' }[o.op];
    if (line) s.push(line);
  });
  const d = Math.max(0, Math.min(4, Math.round(+c.dec || 0)));
  s.push(d ? `return string.format("%.${d}f", x)` : 'return string.format("%d", math.floor(x + 0.5))');
  return `SET(${ls(c.key)}, function() ${s.join('; ')} end)`;
}

// ================================================================ preview values
demo = function () {
  const v = {}; for (const k of Object.getOwnPropertyNames(VARS)) v[k] = VARS[k][1];
  const now = new Date(); v.clock = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  if ($('live').checked) {
    const t = (performance.now() - t0) / 1000;
    v.kmh = Math.round(80 + 45 * Math.sin(t * 0.7)); v.mph = Math.round(v.kmh / 1.609); v.ms = (v.kmh / 3.6).toFixed(1);
    v.knots = Math.round(v.kmh / 1.852); v.hkmh = v.kmh - 1;
    v.driftraw = Math.round(30 * Math.sin(t * 1.1)); v.drift = Math.abs(v.driftraw); v.driftside = v.driftraw < -1 ? 'L' : v.driftraw > 1 ? 'R' : '';
    v.g = Math.abs(1.6 * Math.sin(t * 1.3)).toFixed(1); v.turnraw = Math.round(90 * Math.sin(t * 0.9)); v.turn = Math.abs(v.turnraw);
  }
  v.speed = v.kmh;
  const p = $('press').checked; ['w', 'a', 's', 'd'].forEach(k => { v[k] = p ? 1 : 0; }); v.keys = p ? 'WASD' : '';
  (P.vars || []).forEach(c => { if (c.key) v[c.key] = customJS(c, v); });
  return v;
};

// ================================================================ block rules
const OPS = [['>', 'is more than'], ['<', 'is less than'], ['>=', 'is at least'], ['<=', 'is at most'], ['=', 'is exactly'], ['!=', 'is not'], ['has', 'contains'], ['on', 'is on (1)'], ['off', 'is off (0)']];
const LITKEY = { forward: 'w', back: 's', left: 'a', right: 'd' };
const newRule = (o = {}) => Object.assign({ join: 'and', conds: [{ v: 'kmh', op: '>', val: '100' }], color: '', alpha: '', labelColor: '', text: '', vis: '' }, o);
function allRules(e) {
  const r = (e.rules || []).slice();
  if (e.type === 'button' && LITKEY[e.lit]) r.unshift(newRule({ conds: [{ v: LITKEY[e.lit], op: 'on', val: '' }], color: e.litColor, alpha: 100, labelColor: e.litLabel }));
  return r;
}
function condJS(r, v) {
  const cs = (r.conds || []).filter(c => c.v); if (!cs.length) return true;
  const t = cs.map(c => {
    const x = v[c.v], s = x === undefined || x === null ? '' : String(x), n = parseFloat(s) || 0, k = parseFloat(c.val) || 0, w = String(c.val ?? '');
    switch (c.op) {
      case 'on': return s === '1'; case 'off': return s !== '1';
      case '=': return s === w; case '!=': return s !== w; case 'has': return s.includes(w);
      case '>': return n > k; case '<': return n < k; case '>=': return n >= k; case '<=': return n <= k;
    }
    return false;
  });
  return r.join === 'or' ? t.some(Boolean) : t.every(Boolean);
}
function condLua(r) {
  const cs = (r.conds || []).filter(c => c.v); if (!cs.length) return 'true';
  return cs.map(c => {
    const x = `V[${ls(c.v)}]`;
    switch (c.op) {
      case 'on': return `(${x} == "1")`; case 'off': return `(${x} ~= "1")`;
      case '=': return `(tostring(${x}) == ${ls(c.val ?? '')})`; case '!=': return `(tostring(${x}) ~= ${ls(c.val ?? '')})`;
      case 'has': return `(string.find(tostring(${x} or ""), ${ls(c.val ?? '')}, 1, true) ~= nil)`;
    }
    return `((tonumber(${x}) or 0) ${c.op} ${num(parseFloat(c.val) || 0)})`;
  }).join(r.join === 'or' ? ' or ' : ' and ');
}
const hasAlpha = e => e.type === 'box' || e.type === 'button';
function resolve(e, m, v) {
  const rules = allRules(e); if (!rules.length) return e;
  const r = { ...e, lit: 'none' }; let hid = false;
  rules.forEach(x => {
    if (!condJS(x, v)) return;
    if (x.color) r.color = x.color;
    if (x.alpha !== '' && x.alpha !== undefined && x.alpha !== null && hasAlpha(e)) r.alpha = +x.alpha;
    if (x.labelColor && e.type === 'button') r.labelColor = x.labelColor;
    if (x.text) { if (e.type === 'text') r.text = x.text; else if (e.type === 'button') r.label = x.text; }
    if (x.vis === 'hide') hid = true; if (x.vis === 'show') hid = false;
  });
  r._hid = hid; return r;
}
const _drawEl = drawEl;
drawEl = function (e, m, v, pressed) { const r = resolve(e, m, v); if (r._hid) return; _drawEl(r, m, v, false); };

function partLua(e, m) {
  const rules = allRules(e);
  if (!rules.length) return elLua(e, m);
  const hx = c => '0x' + hex6(c, m).replace('#', '').toUpperCase();
  const al = a => String(Math.round(Math.max(0, Math.min(100, +a || 0)) * 2.55));
  const isText = e.type === 'text', isBtn = e.type === 'button';
  const out = ['do', `    local C, A, LC, TX, HID = ${hx(e.color)}, ${hasAlpha(e) ? al(e.alpha) : '255'}, ${isBtn ? argb(e.labelColor, 100, m) : '0'}, ${ls(isText ? e.text : (e.label || ''))}, false`];
  rules.forEach(r => {
    const set = [];
    if (r.color) set.push('C = ' + hx(r.color));
    if (r.alpha !== '' && r.alpha !== undefined && r.alpha !== null && hasAlpha(e)) set.push('A = ' + al(r.alpha));
    if (r.labelColor && isBtn) set.push('LC = ' + argb(r.labelColor, 100, m));
    if (r.text && (isText || isBtn)) set.push('TX = ' + ls(r.text));
    if (r.vis === 'hide') set.push('HID = true');
    if (r.vis === 'show') set.push('HID = false');
    if (set.length) out.push(`    if ${condLua(r)} then ${set.join('; ')} end`);
  });
  const col = 'A * 16777216 + C', tx = e.bold ? 'BOLD .. fill(TX)' : 'fill(TX)';
  const g = `${num(e.x)}, ${num(e.y)}, ${num(e.w)}, ${num(e.h)}, ${num(e.radius)}`, cl = bool(e.corners !== 'right'), cr = bool(e.corners !== 'left');
  let draw = [];
  if (isText) draw = [`T(${num(e.x)}, ${num(e.y)}, ${tx}, ${col}, "${ALIGN[e.align] || 'TOP_LEFT'}", ${num(e.scale || 1)}, ${bool(e.shadow)})`];
  else if (e.type === 'box') draw = [`SH(${g}, ${col}, ${num(e.border)}, ${argb(e.borderColor, e.borderAlpha, m)}, ${cl}, ${cr})`];
  else if (e.type === 'bar') {
    const b = BARS[e.value] || BARS.speed;
    draw = [`SH(${g}, ${argb(e.track, e.trackAlpha, m)}, 0, 0, true, true)`,
      `SH(${num(e.x)}, ${num(e.y)}, math.floor(${num(e.w)} * clamp(${b[1]} / ${num(e.max || 1)}) + 0.5), ${num(e.h)}, ${num(e.radius)}, ${col}, 0, 0, true, true)`];
  } else if (isBtn) draw = [`SH(${g}, ${col}, ${num(e.border)}, ${argb(e.borderColor, e.borderAlpha, m)}, ${cl}, ${cr})`,
    `T(${num(e.x + Math.floor(e.w / 2))}, ${num(labelY(e))}, ${tx}, LC, "TOP_CENTER", ${num(e.scale || 1)}, false)`];
  out.push('    if not HID then'); draw.forEach(s => out.push('        ' + s)); out.push('    end', 'end');
  return out;
}

// ================================================================ Lua export (replaces the one in export.js)
function usesTiming(m) {
  const s = JSON.stringify(m);
  const used = k => s.includes('{' + k + '}') || s.includes('"v":"' + k + '"');
  return TIMING.some(used) || (P.vars || []).some(c => c.key && used(c.key));
}
genLua = function (m) {
  const vis = m.elements.filter(e => !e.hidden);
  const timing = m.show === 'race' || usesTiming(m);
  const L = ['-- ' + m.name + ', made with the part1cle HUD maker', 'runOutOfBoat = ' + (m.show === 'boat' ? 'false' : 'true')];
  if (timing) L.push('hookTimingSystemScoreboardForRaces = true', 'hookTimingSystemScoreboardForTimeTrials = true');
  L.push('', 'local BOLD = "\\194\\167l"', 'local ACCENT = ' + argb('accent', 100, m), '',
    'PBH_TOP = math.max(PBH_TOP or 0, (speed or 0) * 3.6)', 'V = {}', LUA_PRE);
  Object.getOwnPropertyNames(VARS).map(k => [k, VARS[k]]).forEach(([k, d]) => L.push(`SET("${k}", function() return ${d[2]} end)`));
  L.push('-- sample race values so the module shows up in the bb editor', 'if editorMode and me.position == nil then');
  Object.getOwnPropertyNames(VARS).map(k => [k, VARS[k]]).forEach(([k, d]) => { if (d[3] >= 3) L.push(`    V.${k} = ${ls(d[1])}`); });
  L.push('end');
  (P.vars || []).forEach(c => { const s = customLua(c); if (s) L.push(s); });
  if (m.show === 'race') L.push('if not editorMode and me.position == nil and ex.attempts == nil and ex.total_laps == nil and ex.total_checkpoints == nil and not (type(boatlabs) == "function" and boatlabs().active) then return end');
  L.push(LUA_HELPERS);
  const W = Math.round(m.w), H = Math.round(m.h), sc = m.scale || 1;
  let I = '';
  if (sc !== 1) { L.push(`offsetScale(${num(sc)}, ${num(sc)}, function()`); I = '    '; }
  L.push(I + `offsetPosition(${-Math.floor(W / 2)}, ${-Math.floor(H / 2)}, function()`);
  const J = I + '    ';
  if (m.panel) {
    L.push(J + `SH(0, 0, ${W}, ${H}, ${num(m.radius)}, ${argb(P.theme.surface, P.theme.alpha, m)}, ${num(m.border)}, ${argb(m.borderColor, 100, m)}, ${bool(m.corners !== 'right')}, ${bool(m.corners !== 'left')})`);
    if (m.bar) { const e = edgeOf(m); L.push(J + `R(${e.x}, ${e.y}, 2, ${e.h}, ACCENT)`); }
  }
  if (m.title) L.push(J + `T(${PAD}, 3, ${luaText(m.title, true)}, ACCENT, "TOP_LEFT", 1, false)`, J + `R(2, 13, ${W - 4}, 1, 0x33FFFFFF)`);
  vis.forEach(e => partLua(e, m).forEach(s => L.push(J + s)));
  L.push(I + 'end)');
  if (sc !== 1) L.push('end)');
  return L.join('\n') + '\n';
};

// ================================================================ sidebar
OPEN.blocks = true; OPEN.every = true; OPEN.mine = false;
let valueSearch = '';
function selectOf(o, k, opts, rebuild = true) {
  const s = h('select', {}); opts.forEach(([a, b]) => s.append(h('option', { value: a }, b)));
  s.value = o[k] ?? ''; s.onchange = () => { o[k] = s.value; changed(rebuild); }; return s;
}
function valueSelect(o, k) {
  const s = h('select', { style: 'max-width:150px' });
  GROUPS.forEach((g, gi) => { const og = h('optgroup', { label: g }); Object.entries(VARS).forEach(([key, d]) => { if (d[3] === gi) og.append(h('option', { value: key }, d[0])); }); s.append(og); });
  if ((P.vars || []).length) { const og = h('optgroup', { label: 'Your own values' }); P.vars.forEach(c => { if (c.key) og.append(h('option', { value: c.key }, '{' + c.key + '}' + (c.label ? ' ' + c.label : ''))); }); s.append(og); }
  s.value = o[k] || ''; s.onchange = () => { o[k] = s.value; changed(true); }; return s;
}
function ruleCol(label, r, k) {
  const s = h('select', {});
  [['', 'no change'], ['ink', 'Text'], ['dim', 'Dim text'], ['muted', 'Muted text'], ['accent', 'Accent'], ['custom', 'Custom...']].forEach(([a, b]) => s.append(h('option', { value: a }, b)));
  const custom = String(r[k] || '').startsWith('#');
  const pick = h('input', { type: 'color', value: custom ? r[k] : hex6(r[k] || 'accent') });
  s.value = custom ? 'custom' : (r[k] || ''); pick.style.display = s.value === 'custom' ? '' : 'none';
  s.onchange = () => { r[k] = s.value === 'custom' ? pick.value : s.value; changed(true); };
  pick.oninput = () => { r[k] = pick.value; changed(false); };
  return h('div', { className: 'row' }, h('span', {}, label), s, pick);
}
function ruleBlock(m, e, r, i, v) {
  r.conds = r.conds || [];
  const mv = d => { const j = i + d; if (j < 0 || j >= e.rules.length) return; [e.rules[i], e.rules[j]] = [e.rules[j], e.rules[i]]; changed(true); };
  const when = h('div', { className: 'blk when' + (condJS(r, v) ? ' live' : '') },
    h('div', { className: 'row' }, h('b', {}, 'WHEN'), selectOf(r, 'join', [['and', 'all of these'], ['or', 'any of these']]), h('span', { style: 'flex:1' }),
      btn('\u2191', () => mv(-1)), btn('\u2193', () => mv(1)), h('button', { className: 'sm bad', on: { click: () => { e.rules.splice(i, 1); changed(true); } } }, 'x')));
  r.conds.forEach((c, j) => {
    const val = h('input', { type: 'text', value: c.val ?? '', style: 'width:60px' });
    val.oninput = () => { c.val = val.value; changed(false); };
    if (c.op === 'on' || c.op === 'off') val.style.display = 'none';
    when.append(h('div', { className: 'row' }, valueSelect(c, 'v'), selectOf(c, 'op', OPS), val, btn('x', () => { r.conds.splice(j, 1); changed(true); })));
  });
  when.append(h('div', { className: 'row' }, btn('+ condition', () => { r.conds.push({ v: 'kmh', op: '>', val: '0' }); changed(true); }), r.conds.length ? null : h('span', {}, '(no conditions = always)')));
  const then = h('div', { className: 'blk then' }, h('b', {}, 'THEN'), ruleCol(e.type === 'button' ? 'fill colour' : 'colour', r, 'color'));
  if (hasAlpha(e)) {
    const a = h('input', { type: 'number', value: r.alpha ?? '', placeholder: 'no change', style: 'width:80px' });
    a.oninput = () => { r.alpha = a.value === '' ? '' : Math.max(0, Math.min(100, +a.value)); changed(false); };
    then.append(h('div', { className: 'row' }, h('span', {}, 'opacity %'), a));
  }
  if (e.type === 'text' || e.type === 'button') {
    const t = h('input', { type: 'text', value: r.text || '', placeholder: 'no change', style: 'width:120px' });
    t.oninput = () => { r.text = t.value; changed(false); };
    then.append(h('div', { className: 'row' }, h('span', {}, e.type === 'button' ? 'label becomes' : 'text becomes'), t));
  }
  if (e.type === 'button') then.append(ruleCol('label colour', r, 'labelColor'));
  then.append(h('div', { className: 'row' }, h('span', {}, 'visibility'), selectOf(r, 'vis', [['', 'no change'], ['hide', 'hide it'], ['show', 'show it']])));
  return h('div', { className: 'rule' }, when, then);
}
function rulesCard(m, e) {
  e.rules = e.rules || [];
  const v = demo(), add = o => { e.rules.push(newRule(o)); changed(true); };
  const kids = [h('div', { className: 'hint' }, 'Snap blocks together to change this part while you drive. They run top to bottom, so lower blocks win. A green outline means the block is true in the preview right now.')];
  e.rules.forEach((r, i) => kids.push(ruleBlock(m, e, r, i, v)));
  const presets = [btn('+ When ... then ...', () => add({}))];
  if (e.type !== 'text') presets.push(btn('Light up on W', () => add({ conds: [{ v: 'w', op: 'on', val: '' }], color: 'accent', alpha: hasAlpha(e) ? 100 : '', labelColor: e.type === 'button' ? '#111111' : '' })));
  presets.push(btn('Red over 100 km/h', () => add({ color: '#ff4545' })),
    btn('Only while drifting', () => add({ conds: [{ v: 'drift', op: '<', val: '5' }], vis: 'hide' })),
    btn('Hide when not racing', () => add({ conds: [{ v: 'racing', op: 'off', val: '' }], vis: 'hide' })),
    btn('Red on wall hit', () => add({ conds: [{ v: 'wall', op: 'on', val: '' }], color: '#ff4545' })));
  kids.push(h('div', { className: 'add' }, ...presets));
  return sect('blocks', 'Blocks (' + e.rules.length + ')', ...kids);
}
const valRow = (k, label, val) => h('div', { className: 'vr', title: 'Add {' + k + '}', on: { click: () => insertValue(k) } }, h('code', {}, '{' + k + '}'), h('span', {}, label), h('small', {}, String(val ?? '')));
function valuesCard() {
  const v = demo(), list = h('div', {});
  const q = h('input', { type: 'text', placeholder: 'Search values...', value: valueSearch, style: 'width:100%' });
  const paint = () => {
    list.innerHTML = ''; const s = q.value.toLowerCase(); valueSearch = q.value;
    GROUPS.forEach((g, gi) => {
      const items = Object.entries(VARS).filter(([k, d]) => d[3] === gi && (k + ' ' + d[0]).toLowerCase().includes(s));
      if (!items.length) return;
      list.append(h('div', { className: 'vg' }, g)); items.forEach(([k, d]) => list.append(valRow(k, d[0], v[k])));
    });
    const mine = (P.vars || []).filter(c => c.key && (c.key + ' ' + (c.label || '')).toLowerCase().includes(s));
    if (mine.length) { list.append(h('div', { className: 'vg' }, 'Your own values')); mine.forEach(c => list.append(valRow(c.key, c.label || 'Your value', v[c.key]))); }
  };
  q.oninput = paint; paint();
  return sect('every', 'Every value (' + Object.keys(VARS).length + ')', h('div', { className: 'hint' }, 'Click one to add it to the selected text or button. Grey is what the preview shows.'), q, list);
}
function freeKey() { let i = 1; while (VARS['my' + i] || P.vars.some(c => c.key === 'my' + i)) i++; return 'my' + i; }
function customCard(c, i) {
  const v = demo();
  const keyIn = h('input', { type: 'text', value: c.key || '', style: 'width:90px' });
  keyIn.onchange = () => {
    const k = keyIn.value.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!k || VARS[k] || P.vars.some((o, j) => j !== i && o.key === k)) { alert('Use only letters and numbers, and pick a name that is not already used.'); keyIn.value = c.key; return; }
    c.key = k; changed(true);
  };
  const kids = [h('div', { className: 'row' }, h('code', {}, '{'), keyIn, h('code', {}, '}'), h('span', { className: 'hint' }, '= ' + (v[c.key] ?? '')), h('span', { style: 'flex:1' }),
    h('button', { className: 'sm bad', on: { click: () => { P.vars.splice(i, 1); changed(true); } } }, 'x')), fld('Description', c, 'label')];
  if (c.mode === 'lua') {
    const ta = h('textarea', { rows: 3, style: 'width:100%;font-family:monospace;font-size:11px' }); ta.value = c.lua || '';
    ta.oninput = () => { c.lua = ta.value; changed(false); };
    kids.push(h('div', { className: 'hint' }, 'One line of Lua that gives back a value. You can use V.kmh (or any value name), me.position, me.tt_time, ex.total_laps, speed, xpLevel, TM(ms) to format a time.'), ta, fld('Preview shows', c, 'demo'));
  } else {
    c.ops = c.ops || [];
    const blk = h('div', { className: 'blk calc' }, h('div', { className: 'row' }, h('b', {}, 'START WITH'), valueSelect(c, 'from')));
    c.ops.forEach((o, j) => {
      const n = h('input', { type: 'number', value: o.n ?? 0, style: 'width:64px' });
      n.oninput = () => { o.n = parseFloat(n.value) || 0; changed(false); };
      if (o.op === 'abs') n.style.display = 'none';
      blk.append(h('div', { className: 'row' }, h('b', {}, 'THEN'), selectOf(o, 'op', CALC), n, btn('x', () => { c.ops.splice(j, 1); changed(true); })));
    });
    const d = h('input', { type: 'number', value: c.dec ?? 0, style: 'width:44px' });
    d.oninput = () => { c.dec = Math.max(0, Math.min(4, parseInt(d.value) || 0)); changed(false); };
    blk.append(h('div', { className: 'row' }, btn('+ step', () => { c.ops.push({ op: '*', n: 2 }); changed(true); }), h('b', {}, 'ROUND TO'), d, h('span', {}, 'decimals')));
    kids.push(blk);
  }
  return h('div', { className: 'cv' }, ...kids);
}
function myValuesCard() {
  const list = h('div', {}); P.vars.forEach((c, i) => list.append(customCard(c, i)));
  return sect('mine', 'Make your own values (' + P.vars.length + ')',
    h('div', { className: 'hint' }, 'Make a new {value} from blocks or one line of Lua, then use it in any text, button or block.'), list,
    h('div', { className: 'add' },
      btn('+ Block value', () => { P.vars.push({ key: freeKey(), label: 'Speed in tens', mode: 'blocks', from: 'kmh', ops: [{ op: '/', n: 10 }], dec: 0 }); OPEN.mine = true; changed(true); }),
      btn('+ Lua value', () => { P.vars.push({ key: freeKey(), label: '', mode: 'lua', lua: 'math.floor((speed or 0) * 3.6 / 10) * 10', demo: '80' }); OPEN.mine = true; changed(true); })));
}
const _renderSide = renderSide;
renderSide = function () {
  _renderSide();
  const S = $('side'), m = M(); if (!m) return;
  const title = d => (d.querySelector && d.querySelector('summary') ? d.querySelector('summary').textContent : '');
  const ds = [...S.children];
  ds.filter(d => title(d) === 'Live values').forEach(d => d.remove());
  const e = m.elements[sel];
  if (e) { const part = ds.find(d => title(d).startsWith('Selected')); const b = rulesCard(m, e); if (part) part.after(b); else S.append(b); }
  S.append(valuesCard(), myValuesCard());
};
const _fix = fixProject;
fixProject = function (p) { p = _fix(p); p.vars = Array.isArray(p.vars) ? p.vars : []; return p; };
P.vars = Array.isArray(P.vars) ? P.vars : [];

// ================================================================ BoatLabs time trial board (exact copy of the TT tower in scoreboard.lua)
function blTT() {
  const S = '#141419', W = 224, els = [], ACC = { color: 'accent', alpha: 100, radius: 0 };
  const sec = (y, hh) => els.push(BOX(0, y, W, hh, { color: S, alpha: 90, radius: 0 }));
  const div = y => els.push(BOX(0, y, W, 1, { color: '#ffffff', alpha: 20, radius: 0 }));
  const row = (r, y) => {
    const me = r[4] === 'me';
    if (me) els.push(BOX(0, y, W, 11, { color: '#ffffff', alpha: 13, radius: 0 }), BOX(0, y, 2, 11, ACC));
    els.push(T(21, y + 2, String(r[0]), { align: 'right', color: r[0] === 1 ? 'accent' : 'dim' }),
      T(73, y + 2, r[1], { align: 'right', color: me ? 'ink' : 'dim' }),
      BOX(77, y + 3, 2, 7, { color: r[3], alpha: 100, radius: 0 }), BOX(80, y + 3, 2, 7, { color: r[3], alpha: 100, radius: 0 }),
      BOX(86, y + 2, 8, 8, { color: '#9c7356', alpha: 100, radius: 0 }),
      T(97, y + 2, r[2], { color: me ? 'ink' : 'dim' }));
    if (r[4] && !me) els.push(T(221, y + 2, r[4], { align: 'right', color: 'muted' }));
  };
  sec(0, 25);
  els.push(BOX(0, 0, 2, 14, ACC), BOX(0, 14, 2, 11, ACC), T(6, 3, '{event}', { color: 'accent', bold: true }), T(6, 13, 'Time Trial', { color: 'dim' }));
  sec(27, 35);
  [[1, '58.904', 'Hazel_R', '#e63946', ''], [2, '59.317', 'Wakeboard', '#457b9d', ''], [3, '59.880', 'DriftKing', '#f4a261', '']].forEach((r, i) => row(r, 28 + i * 11));
  sec(64, 47); div(64);
  [[4, '1:00.412', 'Tidal', '#8338ec', ''], [5, '{pb}', '{name}', '#a2ef44', 'me'], [6, '1:01.050', 'Skimmer', '#2a9d8f', ''], [7, '1:01.598', 'Oarsome', '#e9c46a', '11/14 CP']].forEach((r, i) => row(r, 66 + i * 11));
  sec(113, 36); div(113);
  els.push(T(3, 116, 'Personal Best', { color: 'accent', bold: true }),
    BOX(3, 126, 9, 9, { color: '#e8b923', alpha: 100, radius: 2 }), T(17, 127, '{pb}', { color: 'ink' }),
    T(71, 127, '{togo} to', { color: '#fab219' }), BOX(128, 126, 9, 9, { color: '#5ee0e6', alpha: 100, radius: 2 }),
    T(3, 138, 'TOP {toppct}% of players', { color: 'muted' }));
  sec(151, 14); div(151);
  els.push(BOX(3, 154, 9, 9, { color: '#8a8a82', alpha: 60, radius: 1 }), T(15, 155, '{finishes}', { color: 'muted' }),
    BOX(35, 154, 9, 9, { color: '#8a8a82', alpha: 60, radius: 1 }), T(47, 155, '{attempts}', { color: 'muted' }),
    BOX(73, 154, 9, 9, { color: '#8a8a82', alpha: 60, radius: 1 }), T(85, 155, '{timespent}', { color: 'muted' }));
  return { name: 'BoatLabs time trial', w: W, h: 165, panel: false, bar: false, show: 'race', elements: els };
}
// time trial board preset removed (time trial data does not come through without the bridge mod)
(function () {
  return;
  if (after) after.after(o); else $('tplSel').append(o);
})();

// ================================================================ styles
document.head.append(h('style', {}, `
.blk{border-radius:7px;padding:6px 8px;margin:6px 0;font-size:12px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.blk b{font-size:11px;letter-spacing:.5px}
.blk .row{gap:4px;margin:3px 0}
.blk select,.blk input{font-size:11px;padding:2px 4px;border-radius:4px;border:0;background:rgba(255,255,255,.92);color:#111}
.blk.when{background:#e6a817;color:#1b1300}
.blk.when.live{outline:2px solid var(--acc)}
.blk.then{background:#4c7bf4;color:#fff;margin-left:14px;margin-top:-6px;border-top-left-radius:0}
.blk.calc{background:#9b5de5;color:#fff}
.rule{margin-bottom:10px}
.vg{margin:8px 0 2px;font-size:11px;color:var(--acc);text-transform:uppercase;letter-spacing:.5px}
.vr{display:flex;gap:6px;align-items:baseline;padding:2px 4px;border-radius:4px;cursor:pointer;font-size:12px}
.vr:hover{background:rgba(255,255,255,.08)}
.vr code{color:var(--acc);min-width:84px}
.vr span{flex:1}
.vr small{color:#8a8a82}
.cv{border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:6px;margin:6px 0}
`));

renderAll();
