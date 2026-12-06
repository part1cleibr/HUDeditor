// part1cle HUD maker: Python-style code for parts + driver / event values. Loaded after extras.js.
const NL = String.fromCharCode(10), TAB = String.fromCharCode(9);

// ================================================================ more values
GROUPS.push('Other drivers', 'Events and flashing');
const MORE = {
  leader: ['Name in P1', 'Hazel_R', '(byPos[1] or {}).player_name or ""', 5],
  leadertime: ['P1 best time', '1:01.234', 'TM((byPos[1] or {}).tt_time)', 5],
  ahead: ['Name of the driver in front of you', 'Wakeboard', 'ahead.player_name or ""', 5],
  aheadpos: ['Position of the driver in front', 2, 'ahead.position or ""', 5],
  aheadgap: ['Gap to the driver in front', '0.842', 'RGAP(ahead)', 5],
  aheadtyre: ['Tyre of the driver in front', 'S', 'TY[ahead.paddle_type or ""] or ""', 5],
  aheadpit: ['Driver in front is in the pits (1 or 0)', 0, 'YN(ahead.in_pit)', 5],
  behind: ['Name of the driver behind you', 'DriftKing', 'behind.player_name or ""', 5],
  behindpos: ['Position of the driver behind', 4, 'behind.position or ""', 5],
  behindgap: ['Gap to the driver behind', '0.517', 'RGAP(behind)', 5],
  behindtyre: ['Tyre of the driver behind', 'H', 'TY[behind.paddle_type or ""] or ""', 5],
  behindpit: ['Driver behind is in the pits (1 or 0)', 0, 'YN(behind.in_pit)', 5],
  fl_name: ['Who has the fastest lap', 'Wakeboard', 'flr.player_name or ""', 5],
  fl_time: ['Fastest lap time', '1:01.987', 'flr.tt_time and TM(flr.tt_time) or ""', 5],
  fl_pos: ['Position of the fastest lap driver', 2, 'flr.position or ""', 5],
  fl_me: ['You have the fastest lap (1 or 0)', 0, 'YN(flr.player_name ~= nil and flr.player_name == playerName)', 5],
  last: ['Name in last place', 'Keelhaul', '(byPos[n] or {}).player_name or ""', 5],
  pitting: ['Drivers in the pits right now', 1, 'nPit', 5],
  dnfs: ['Drivers out (DNF)', 0, 'nDnf', 5],
  finished: ['Drivers finished', 0, 'nFin', 5],
  fl_new: ['1 for 5 seconds after a new fastest lap', 1, 'YN(flAge < 5)', 6],
  fl_age: ['Seconds since the fastest lap was set', 2, 'flAge < 999 and math.floor(flAge) or 999', 6],
  pos_up: ['1 for 3 seconds after you gain a place', 0, 'YN(posAge < 3 and posOld ~= nil and type(me.position) == "number" and me.position < posOld)', 6],
  pos_down: ['1 for 3 seconds after you lose a place', 0, 'YN(posAge < 3 and posOld ~= nil and type(me.position) == "number" and me.position > posOld)', 6],
  pos_gained: ['Places gained in the last change (- = lost)', 1, '(posOld ~= nil and type(me.position) == "number") and (posOld - me.position) or 0', 6],
  lap_new: ['1 for 3 seconds after you start a new lap', 0, 'YN(lapAge < 3)', 6],
  pb_new: ['1 for 5 seconds after you beat your best', 0, 'YN(pbAge < 5 and pbOld ~= nil and type(me.tt_time) == "number" and me.tt_time < pbOld)', 6],
  blink: ['Flips 1 / 0 four times a second', 1, 'math.floor(NOW * 4) % 2', 6],
  pulse: ['Goes smoothly 10 to 100 (use for alpha)', 100, 'math.floor(55 + 45 * math.sin(NOW * 6))', 6]
};
const NAMES = ['Hazel_R', 'Wakeboard', 'part1cle', 'DriftKing', 'Tidal', 'Skimmer', 'Oarsome', 'Keelhaul'];
for (let i = 1; i <= 8; i++) MORE['p' + i] = ['Name in P' + i, NAMES[i - 1], '(byPos[' + i + '] or {}).player_name or ""', 5];
Object.assign(VARS, MORE);
Object.keys(MORE).forEach(k => { if (k !== 'blink' && k !== 'pulse') TIMING.push(k); });

const _demoS = demo;
demo = function () {
  const v = _demoS(), t = performance.now() / 1000;
  v.blink = Math.floor(t * 4) % 2; v.pulse = Math.floor(55 + 45 * Math.sin(t * 6));
  if ($('live').checked) {
    const c = t % 14;
    v.fl_new = c < 5 ? 1 : 0; v.fl_age = Math.floor(c);
    v.pos_up = c > 6 && c < 9 ? 1 : 0; v.pos_down = c > 9 && c < 12 ? 1 : 0; v.pos_gained = v.pos_down ? -1 : 1;
    v.lap_new = c > 12 ? 1 : 0; v.pb_new = c > 12 ? 1 : 0;
  }
  return v;
};

// ---- {field:who} values for ANY driver, e.g. {name:1} {gap:ahead} {best:p3}
const DYN_F = { name: 'Driver name', pos: 'Position', gap: 'Gap to you (- = in front of you)', int: 'Gap to the leader', best: 'Best lap time', tyre: 'Tyre letter', tyrename: 'Tyre name', wear: 'Tyre wear', laps: 'Laps done', pits: 'Pit stops', cp: 'Checkpoints', points: 'Event points', pit: 'In the pits (1/0)', dnf: 'DNF (1/0)', fl: 'Has the fastest lap (1/0)', drs: 'DRS state', isme: 'Is you (1/0)' };
const DYN_WHO = ['ahead', 'behind', 'me', 'leader', 'last', 'fl'];
function dynParse(k) {
  const m = /^([a-z_]+):([a-z0-9_]+)$/i.exec(String(k));
  if (!m || !DYN_F[m[1].toLowerCase()]) return null;
  const w = m[2].toLowerCase(), d = /[0-9]+/.exec(w);
  if (d || DYN_WHO.includes(w)) return { f: m[1].toLowerCase(), w, n: d ? +d[0] : 0 };
  return null;
}
const isDyn = k => !!dynParse(k);
function dynDemo(k, v) {
  const q = dynParse(k); if (!q) return undefined;
  const me = parseInt(v.pos, 10) || 3, N = 8;
  const i = q.n || { ahead: me - 1, behind: me + 1, me, leader: 1, last: N, fl: 2 }[q.w];
  if (!i || i < 1 || i > N) return '';
  const g = s => (s < 0 ? '-' : '+') + Math.abs(s).toFixed(3);
  const ty = ['S', 'M', 'H', 'S', 'M', 'H', 'S', 'M'][i - 1], TN = { S: 'SOFT', M: 'MEDIUM', H: 'HARD' };
  return ({ name: NAMES[i - 1] || ('Driver' + i), pos: i, gap: i === me ? '' : g((i - me) * 0.731), int: i === 1 ? '' : '+' + ((i - 1) * 0.612).toFixed(3), best: '1:0' + (1 + i % 3) + '.' + String(100 + (i * 97) % 900), tyre: ty, tyrename: TN[ty], wear: 100 - i * 7, laps: 4, pits: i % 2, cp: 12, points: Math.max(0, 25 - i * 3), pit: i === 6 ? 1 : 0, dnf: 0, fl: i === 2 ? 1 : 0, drs: 'OFF', isme: i === me ? 1 : 0 })[q.f];
}
const _demoP = demo;
demo = function () {
  const v = _demoP();
  return new Proxy(v, { has: (t, k) => (k in t) || isDyn(k), get: (t, k) => ((k in t) ? t[k] : (typeof k === 'string' ? dynDemo(k, t) : undefined)) });
};

const PAL_HEX = { purple: '#a053fd', fastest: '#a053fd', red: '#d03b3b', green: '#0ca30c', yellow: '#fab219', orange: '#ec835a', blue: '#45abff', white: '#ffffff', black: '#000000', gold: '#ffd700', silver: '#c0c0c0', bronze: '#cd7f32', diamond: '#4ee2ec', netherite: '#4a4040', pink: '#ff6ec7', grey: '#8a8a82', gray: '#8a8a82', soft: '#ff432c', medium: '#ffef28', hard: '#f6f6f6', intermediate: '#acff7a', inter: '#acff7a', wet: '#45abff' };
const THEME_NAMES = ['accent', 'ink', 'dim', 'muted', 'surface'];

// ================================================================ Lua support code
function scriptPre(m) {
  const HX_FB = { accent: 'A2EF44', ink: 'FFFFFF', dim: 'C3C2B7', muted: '8A8A82', surface: '141419' };
  const hx = c => { let v = ''; try { v = String(hex6(c, m) || ''); } catch (e) {} v = v.replace('#', ''); if (/^[0-9a-fA-F]{3}$/.test(v)) v = v.split('').map(x => x + x).join(''); if (/^[0-9a-fA-F]{8}$/.test(v)) v = v.slice(2); return '0x' + (/^[0-9a-fA-F]{6}$/.test(v) ? v : (HX_FB[c] || 'FFFFFF')).toUpperCase(); };
  const pal = THEME_NAMES.map(k => k + ' = ' + hx(k)).concat(Object.entries(PAL_HEX).map(([k, c]) => k + ' = ' + hx(c)));
  return [
    'local NOW = os.clock()',
    'local byPos, flr, nPit, nDnf, nFin = {}, nil, 0, 0, 0',
    'for _, r in pairs(rows) do',
    '    if type(r.position) == "number" then byPos[r.position] = r end',
    '    if r.fastest_lap then flr = r end',
    '    if r.in_pit then nPit = nPit + 1 end',
    '    if r.dnf then nDnf = nDnf + 1 end',
    '    if r.finished then nFin = nFin + 1 end',
    'end',
    'flr = flr or {}',
    'local ahead, behind = {}, {}',
    'if type(me.position) == "number" then ahead = byPos[me.position - 1] or {}; behind = byPos[me.position + 1] or {} end',
    'local TY = { SOFT = "S", MEDIUM = "M", HARD = "H", INTERMEDIATE = "I", WET = "W" }',
    'local function RGAP(r)',
    '    local a, b = me.time_diff_from_first_ms, r.time_diff_from_first_ms',
    '    if a == nil and me.position == 1 then a = 0 end',
    '    if b == nil and r.position == 1 then b = 0 end',
    '    if type(a) ~= "number" or type(b) ~= "number" then return "" end',
    '    return GP(a - b)',
    'end',
    'PBH_EV = PBH_EV or {}',
    'local function CHG(name, cur)',
    '    local e = PBH_EV[name]',
    '    if not e then e = { v = cur, t = -1000000 }; PBH_EV[name] = e end',
    '    if cur ~= nil and cur ~= e.v then',
    '        if e.v ~= nil then e.t = NOW; e.old = e.v end',
    '        e.v = cur',
    '    end',
    '    return NOW - e.t, e.old',
    'end',
    'local flAge = CHG("fl", flr.player_name and (flr.player_name .. ":" .. tostring(flr.tt_time)) or nil)',
    'local posAge, posOld = CHG("pos", me.position)',
    'local lapAge = CHG("lap", me.laps)',
    'local pbAge, pbOld = CHG("pb", me.tt_time)',
    '-- {field:who} values for any driver',
    'local DF = {}',
    'DF.name = function(r) return r.player_name end',
    'DF.pos = function(r) return r.position end',
    'DF.gap = function(r)',
    '    if r == me then return "" end',
    '    local a, b = me.time_diff_from_first_ms, r.time_diff_from_first_ms',
    '    if a == nil and me.position == 1 then a = 0 end',
    '    if b == nil and r.position == 1 then b = 0 end',
    '    if type(a) ~= "number" or type(b) ~= "number" then return "" end',
    '    return ((b - a) < 0 and "-" or "+") .. GP(b - a)',
    'end',
    'DF.int = function(r) local d = r.time_diff_from_first_ms if r.position == 1 or type(d) ~= "number" then return "" end return "+" .. GP(d) end',
    'DF.best = function(r) return TM(r.tt_time) end',
    'DF.tyre = function(r) return TY[r.paddle_type] or r.paddle_type end',
    'DF.tyrename = function(r) return r.paddle_type end',
    'DF.wear = function(r) return r.paddle_durability end',
    'DF.laps = function(r) return r.laps end',
    'DF.pits = function(r) return r.pits end',
    'DF.cp = function(r) return r.checkpoints end',
    'DF.points = function(r) return r.event_points end',
    'DF.pit = function(r) return YN(r.in_pit) end',
    'DF.dnf = function(r) return YN(r.dnf) end',
    'DF.fl = function(r) return YN(r.fastest_lap) end',
    'DF.drs = function(r) return r.drs_state end',
    'DF.isme = function(r) return YN(r.player_name ~= nil and r.player_name == playerName) end',
    'local DW = { me = me, ahead = ahead, behind = behind, leader = byPos[1], last = byPos[n], fl = flr }',
    'local function DRV(k)',
    '    if type(k) ~= "string" then return nil end',
    '    local f, w = string.match(k, "^([%a_]+):([%w_]+)$")',
    '    if not f then return nil end',
    '    f, w = string.lower(f), string.lower(w)',
    '    if not DF[f] then return nil end',
    '    local r = DW[w]',
    '    if r == nil then local d = string.match(w, "%d+") if d then r = byPos[tonumber(d)] end end',
    '    if type(r) ~= "table" or r.player_name == nil then return "" end',
    '    local ok, v = pcall(DF[f], r)',
    '    if not ok or v == nil then return "" end',
    '    if type(v) == "number" and v == math.floor(v) then return string.format("%d", v) end',
    '    return tostring(v)',
    'end',
    'if setmetatable then setmetatable(V, { __index = function(t, k) return DRV(k) end }) end',
    '-- helpers for your code',
    'local PAL = { ' + pal.join(', ') + ' }',
    'local function N(x) if x == true then return 1 elseif x == false or x == nil then return 0 end return tonumber(x) or 0 end',
    'local function ISN(x) return type(x) == "number" or (type(x) == "string" and tonumber(x) ~= nil) end',
    'local function STR(x)',
    '    if x == true then return "1" elseif x == false then return "0" elseif x == nil then return "" end',
    '    if type(x) == "number" and x == math.floor(x) and math.abs(x) < 1e15 then return string.format("%d", x) end',
    '    return tostring(x)',
    'end',
    'local function TRU(x) return x ~= nil and x ~= false and x ~= "" and x ~= "0" and x ~= 0 end',
    'local function EQ(a, b) if ISN(a) and ISN(b) then return N(a) == N(b) end return STR(a) == STR(b) end',
    'local function ADD(a, b) if ISN(a) and ISN(b) then return N(a) + N(b) end return STR(a) .. STR(b) end',
    'local function IN(a, b) return string.find(STR(b), STR(a), 1, true) ~= nil end',
    'local function DIV(a, b) local y = N(b) if y == 0 then return 0 end return N(a) / y end',
    'local function MOD(a, b) local y = N(b) if y == 0 then return 0 end return N(a) % y end',
    'local function RND(x, d) local k = 10 ^ N(d) return math.floor(N(x) * k + 0.5) / k end',
    'local function INT(x) x = N(x) if x < 0 then return math.ceil(x) end return math.floor(x) end',
    'local function COL(s)',
    '    s = STR(s)',
    '    local hx = string.match(s, "^#?(%x%x%x%x%x%x)$")',
    '    if hx then return tonumber(hx, 16) end',
    '    return PAL[string.lower(s)] or 0xFFFFFF',
    'end'
  ].join(NL);
}

// ================================================================ the little Python
const PY_SET = { color: 'color', colour: 'color', alpha: 'alpha', opacity: 'alpha', text: 'text', label: 'text', label_color: 'labelColor', label_colour: 'labelColor', labelcolor: 'labelColor' };
const PY_FN = ['abs', 'round', 'min', 'max', 'int', 'str', 'upper', 'lower', 'len'];
const pyErr = (ln, msg) => ({ py: true, msg: 'Line ' + ln + ': ' + msg });

function pyTok(line, ln) {
  const out = []; let i = 0, m;
  while (i < line.length) {
    const c = line[i], rest = line.slice(i);
    if (c === ' ') { i++; continue; }
    if (c === '#') {
      if ((m = /^#[0-9a-fA-F]{6}(?![0-9a-zA-Z_])/.exec(rest))) { out.push({ t: 'str', v: m[0] }); i += 7; continue; }
      break;
    }
    if (c === '"' || c === "'") {
      const j = line.indexOf(c, i + 1);
      if (j < 0) throw pyErr(ln, 'this text is missing its closing ' + c);
      out.push({ t: 'str', v: line.slice(i + 1, j) }); i = j + 1; continue;
    }
    if (c === '{') {
      const j = line.indexOf('}', i);
      if (j < 0) throw pyErr(ln, 'a { is missing its }');
      out.push({ t: 'var', v: line.slice(i + 1, j).trim() }); i = j + 1; continue;
    }
    if ((m = /^[0-9]+([.][0-9]+)?/.exec(rest))) { out.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest))) { out.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
    if ((m = /^(==|!=|>=|<=|[<>=+*/(),:%-])/.exec(rest))) { out.push({ t: 'op', v: m[0] }); i += m[0].length; continue; }
    throw pyErr(ln, "I don't understand '" + c + "'");
  }
  return out;
}

function pyExpr(tk, ln, vars) {
  let p = 0;
  const isOp = v => tk[p] && tk[p].t === 'op' && tk[p].v === v;
  const isId = v => tk[p] && tk[p].t === 'id' && tk[p].v === v;
  const need = v => { if (!isOp(v)) throw pyErr(ln, "expected '" + v + "'"); p++; };
  const useVar = k => { if (!vars.has(k)) vars.set(k, ln); return { o: 'var', v: k }; };
  function eOr() { let a = eAnd(); while (isId('or')) { p++; a = { o: 'or', a, b: eAnd() }; } return a; }
  function eAnd() { let a = eNot(); while (isId('and')) { p++; a = { o: 'and', a, b: eNot() }; } return a; }
  function eNot() { if (isId('not')) { p++; return { o: 'not', a: eNot() }; } return eCmp(); }
  function eCmp() {
    let a = eAdd();
    for (;;) {
      const t = tk[p];
      if (t && t.t === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(t.v)) { p++; a = { o: t.v, a, b: eAdd() }; }
      else if (isId('in')) { p++; a = { o: 'in', a, b: eAdd() }; }
      else if (isId('not') && tk[p + 1] && tk[p + 1].t === 'id' && tk[p + 1].v === 'in') { p += 2; a = { o: 'notin', a, b: eAdd() }; }
      else return a;
    }
  }
  function eAdd() { let a = eMul(); while (isOp('+') || isOp('-')) { const o = tk[p++].v; a = { o, a, b: eMul() }; } return a; }
  function eMul() { let a = eUn(); while (isOp('*') || isOp('/') || isOp('%')) { const o = tk[p++].v; a = { o, a, b: eUn() }; } return a; }
  function eUn() { if (isOp('-')) { p++; return { o: 'neg', a: eUn() }; } return ePrim(); }
  function ePrim() {
    const t = tk[p];
    if (!t) throw pyErr(ln, 'something is missing at the end of this line');
    if (t.t === 'num') { p++; return { o: 'num', v: t.v }; }
    if (t.t === 'str') { p++; (t.v.match(/[{][A-Za-z0-9_:]+[}]/g) || []).forEach(x => useVar(x.slice(1, -1))); return { o: 'str', v: t.v }; }
    if (t.t === 'var') { p++; return useVar(t.v); }
    if (isOp('(')) { p++; const e = eOr(); need(')'); return e; }
    if (t.t === 'id') {
      p++;
      if (t.v === 'True') return { o: 'num', v: 1 };
      if (t.v === 'False') return { o: 'num', v: 0 };
      if (isOp('(')) {
        if (!PY_FN.includes(t.v)) throw pyErr(ln, "there's no function called " + t.v + '. You can use: ' + PY_FN.join(', '));
        p++; const args = [];
        if (!isOp(')')) { args.push(eOr()); while (isOp(',')) { p++; args.push(eOr()); } }
        need(')');
        if (!args.length) throw pyErr(ln, t.v + '() needs something inside the brackets');
        return { o: 'fn', v: t.v, args };
      }
      return useVar(t.v);
    }
    if (t.v === '=') throw pyErr(ln, 'use == to compare. A single = is only for setting things');
    throw pyErr(ln, "didn't expect '" + t.v + "' here");
  }
  const e = eOr();
  if (p < tk.length) throw pyErr(ln, tk[p].v === '=' ? 'use == to compare. A single = is only for setting things' : "didn't expect '" + tk[p].v + "' here");
  return e;
}

function pyParse(src) {
  const lines = [], vars = new Map();
  String(src || '').split(NL).forEach((raw, i) => {
    const s = raw.split(TAB).join('    ').replace(/ +$/, '');
    const tk = pyTok(s, i + 1);
    if (tk.length) lines.push({ ind: s.length - s.replace(/^ +/, '').length, tk, ln: i + 1 });
  });
  if (lines.length && lines[0].ind) throw pyErr(lines[0].ln, "the first line shouldn't be indented");
  let k = 0;
  const kw = (L, ...w) => L.tk[0].t === 'id' && w.includes(L.tk[0].v);
  function cond(L) {
    let tk = L.tk.slice(1);
    const last = tk[tk.length - 1];
    if (!last || last.t !== 'op' || last.v !== ':') throw pyErr(L.ln, L.tk[0].v + " lines have to end with ':'");
    tk = tk.slice(0, -1);
    if (!tk.length) throw pyErr(L.ln, L.tk[0].v + ' needs something to check, like ' + L.tk[0].v + ' {kmh} > 100:');
    return pyExpr(tk, L.ln, vars);
  }
  function sub(L) {
    k++;
    if (k >= lines.length || lines[k].ind <= L.ind) throw pyErr(L.ln, 'put what should happen on the next lines, indented by 4 spaces');
    return block(lines[k].ind);
  }
  function stmt(L) {
    const t = L.tk, a = t[0];
    if (a.t === 'id' && ['hide', 'show', 'pass'].includes(a.v)) {
      const r = t.slice(1);
      if (r.length && !(r.length === 2 && r[0].v === '(' && r[1].v === ')')) throw pyErr(L.ln, a.v + ' goes on its own line');
      return { s: a.v };
    }
    if (a.t === 'id' && t[1] && t[1].t === 'op' && t[1].v === '=') {
      const key = PY_SET[a.v.toLowerCase()];
      if (!key) throw pyErr(L.ln, "you can't set '" + a.v + "'. You can set: color, alpha, text, label_color");
      if (t.length < 3) throw pyErr(L.ln, 'what should ' + a.v + ' be?');
      return { s: 'set', k: key, e: pyExpr(t.slice(2), L.ln, vars) };
    }
    const last = t[t.length - 1];
    if (last.t === 'op' && last.v === ':') throw pyErr(L.ln, "lines ending in ':' need to start with if, elif or else");
    throw pyErr(L.ln, "I don't know what to do with this line");
  }
  function block(ind) {
    const body = [];
    while (k < lines.length && lines[k].ind === ind) {
      const L = lines[k];
      if (kw(L, 'elif', 'else')) throw pyErr(L.ln, L.tk[0].v + ' needs an if above it, at the same indent');
      if (kw(L, 'if')) {
        const node = { s: 'if', br: [{ c: cond(L), body: sub(L) }], els: null };
        while (k < lines.length && lines[k].ind === ind && kw(lines[k], 'elif', 'else')) {
          const E = lines[k];
          if (E.tk[0].v === 'elif') { node.br.push({ c: cond(E), body: sub(E) }); continue; }
          if (!(E.tk.length === 2 && E.tk[1].v === ':')) throw pyErr(E.ln, "write else like this: else:");
          node.els = sub(E); break;
        }
        body.push(node); continue;
      }
      body.push(stmt(L)); k++;
    }
    if (k < lines.length && lines[k].ind > ind) throw pyErr(lines[k].ln, 'this line is indented more than it should be');
    return body;
  }
  const prog = block(0);
  if (k < lines.length) throw pyErr(lines[k].ln, 'this line is indented wrong');
  return { prog, vars };
}

const PYC = new Map();
function pyGet(src) {
  let c = PYC.get(src);
  if (!c) {
    try { c = pyParse(src); } catch (x) { c = { err: x && x.py ? x.msg : String(x), vars: new Map() }; }
    if (PYC.size > 300) PYC.clear();
    PYC.set(src, c);
  }
  if (c.err) return c;
  for (const [k, ln] of c.vars) {
    if (!(k in VARS) && !isDyn(k) && !(P.vars || []).some(x => x.key === k)) return { err: 'Line ' + ln + ': there is no value called {' + k + '}. Check the Every value list.', vars: c.vars };
  }
  return c;
}

// ---------------- run it in the preview
const pyIsN = x => typeof x === 'number' || (typeof x === 'string' && x.trim() !== '' && !isNaN(+x));
const pyN = x => x === true ? 1 : (x === false || x == null) ? 0 : pyIsN(x) ? +x : 0;
const pyS = x => x === true ? '1' : x === false ? '0' : x == null ? '' : typeof x === 'number' ? String(Math.round(x * 1e6) / 1e6) : String(x);
const pyT = x => !(x == null || x === false || x === '' || x === '0' || x === 0);
const pyEq = (a, b) => pyIsN(a) && pyIsN(b) ? +a === +b : pyS(a) === pyS(b);
function pyEv(n, v) {
  const A = () => pyEv(n.a, v), B = () => pyEv(n.b, v);
  switch (n.o) {
    case 'num': return n.v;
    case 'str': return fill(n.v, v);
    case 'var': { const x = v[n.v]; return x == null ? '' : x; }
    case 'or': return pyT(A()) || pyT(B());
    case 'and': return pyT(A()) && pyT(B());
    case 'not': return !pyT(A());
    case '==': return pyEq(A(), B());
    case '!=': return !pyEq(A(), B());
    case '<': return pyN(A()) < pyN(B());
    case '>': return pyN(A()) > pyN(B());
    case '<=': return pyN(A()) <= pyN(B());
    case '>=': return pyN(A()) >= pyN(B());
    case 'in': return pyS(B()).includes(pyS(A()));
    case 'notin': return !pyS(B()).includes(pyS(A()));
    case '+': { const a = A(), b = B(); return pyIsN(a) && pyIsN(b) ? +a + +b : pyS(a) + pyS(b); }
    case '-': return pyN(A()) - pyN(B());
    case '*': return pyN(A()) * pyN(B());
    case '/': { const d = pyN(B()); return d ? pyN(A()) / d : 0; }
    case '%': { const d = pyN(B()), a = pyN(A()); return d ? a - Math.floor(a / d) * d : 0; }
    case 'neg': return -pyN(A());
    case 'fn': {
      const g = n.args.map(x => pyEv(x, v));
      switch (n.v) {
        case 'abs': return Math.abs(pyN(g[0]));
        case 'round': { const k = Math.pow(10, pyN(g[1])); return Math.floor(pyN(g[0]) * k + 0.5) / k; }
        case 'min': return Math.min(...g.map(pyN));
        case 'max': return Math.max(...g.map(pyN));
        case 'int': { const x = pyN(g[0]); return x < 0 ? Math.ceil(x) : Math.floor(x); }
        case 'str': return pyS(g[0]);
        case 'upper': return pyS(g[0]).toUpperCase();
        case 'lower': return pyS(g[0]).toLowerCase();
        case 'len': return pyS(g[0]).length;
      }
    }
  }
  return '';
}
function pyRun(body, v, st) {
  for (const s of body) {
    if (s.s === 'if') {
      let done = false;
      for (const b of s.br) if (pyT(pyEv(b.c, v))) { pyRun(b.body, v, st); done = true; break; }
      if (!done && s.els) pyRun(s.els, v, st);
    } else if (s.s === 'set') st[s.k] = pyEv(s.e, v);
    else if (s.s === 'hide') st.hide = true;
    else if (s.s === 'show') st.hide = false;
  }
  return st;
}
function pyColor(x) {
  const s = pyS(x).trim(), l = s.toLowerCase();
  if (/^#?[0-9a-fA-F]{6}$/.test(s)) return '#' + l.replace('#', '');
  if (THEME_NAMES.includes(l)) return l;
  return PAL_HEX[l] || '#ffffff';
}

// ---------------- turn it into Lua
const pyNum = x => String(+x);
function pyLx(n) {
  const A = () => pyLx(n.a), B = () => pyLx(n.b);
  switch (n.o) {
    case 'num': return pyNum(n.v);
    case 'str': return 'fill(' + ls(n.v) + ')';
    case 'var': return 'V[' + ls(n.v) + ']';
    case 'or': return '(TRU(' + A() + ') or TRU(' + B() + '))';
    case 'and': return '(TRU(' + A() + ') and TRU(' + B() + '))';
    case 'not': return '(not TRU(' + A() + '))';
    case '==': return 'EQ(' + A() + ', ' + B() + ')';
    case '!=': return '(not EQ(' + A() + ', ' + B() + '))';
    case '<': case '>': case '<=': case '>=': return '(N(' + A() + ') ' + n.o + ' N(' + B() + '))';
    case 'in': return 'IN(' + A() + ', ' + B() + ')';
    case 'notin': return '(not IN(' + A() + ', ' + B() + '))';
    case '+': return 'ADD(' + A() + ', ' + B() + ')';
    case '-': case '*': return '(N(' + A() + ') ' + n.o + ' N(' + B() + '))';
    case '/': return 'DIV(' + A() + ', ' + B() + ')';
    case '%': return 'MOD(' + A() + ', ' + B() + ')';
    case 'neg': return '(-N(' + A() + '))';
    case 'fn': {
      const g = n.args.map(pyLx);
      switch (n.v) {
        case 'abs': return 'math.abs(N(' + g[0] + '))';
        case 'round': return 'RND(' + g[0] + ', ' + (g[1] || '0') + ')';
        case 'min': return 'math.min(' + g.map(x => 'N(' + x + ')').join(', ') + ')';
        case 'max': return 'math.max(' + g.map(x => 'N(' + x + ')').join(', ') + ')';
        case 'int': return 'INT(' + g[0] + ')';
        case 'str': return 'STR(' + g[0] + ')';
        case 'upper': return 'string.upper(STR(' + g[0] + '))';
        case 'lower': return 'string.lower(STR(' + g[0] + '))';
        case 'len': return '(#STR(' + g[0] + '))';
      }
    }
  }
  return '""';
}
function pyLs(body, ind, out) {
  body.forEach(s => {
    if (s.s === 'if') {
      s.br.forEach((b, i) => { out.push(ind + (i ? 'elseif ' : 'if ') + 'TRU(' + pyLx(b.c) + ') then'); pyLs(b.body, ind + '    ', out); });
      if (s.els) { out.push(ind + 'else'); pyLs(s.els, ind + '    ', out); }
      out.push(ind + 'end');
    } else if (s.s === 'set') {
      const x = pyLx(s.e);
      if (s.k === 'color') out.push(ind + 'C = COL(' + x + ')');
      else if (s.k === 'alpha') out.push(ind + 'A = math.floor(math.max(0, math.min(100, N(' + x + '))) * 2.55 + 0.5)');
      else if (s.k === 'text') out.push(ind + 'TX = STR(' + x + ')');
      else if (s.k === 'labelColor') out.push(ind + 'LC = 4278190080 + COL(' + x + ')');
    } else if (s.s === 'hide') out.push(ind + 'HID = true');
    else if (s.s === 'show') out.push(ind + 'HID = false');
  });
  return out;
}

// ================================================================ hook into the editor
function litCode(e) {
  if (e.type !== 'button' || !LITKEY[e.lit]) return '';
  return [NL + '# from "Lights up on"', 'if {' + LITKEY[e.lit] + '} == 1:', '    color = "' + (e.litColor || 'accent') + '"', '    alpha = 100', '    label_color = "' + (e.litLabel || 'black') + '"'].join(NL);
}
const pySource = e => (e.code || '').trim() ? (e.code || '') + litCode(e) : '';
function rulesToCode(rules) {
  const q = s => '"' + String(s).split('"').join("'") + '"';
  const L = ['# made from your old blocks'];
  rules.forEach(r => {
    const cs = (r.conds || []).filter(c => c.v).map(c => {
      const val = c.val == null ? '' : c.val, lit = pyIsN(val) ? String(+val) : q(val), vv = '{' + c.v + '}';
      switch (c.op) {
        case 'on': return vv + ' == 1';
        case 'off': return vv + ' != 1';
        case '=': return vv + ' == ' + lit;
        case 'has': return lit + ' in ' + vv;
      }
      return vv + ' ' + c.op + ' ' + lit;
    });
    L.push('if ' + (cs.length ? cs.join(r.join === 'or' ? ' or ' : ' and ') : 'True') + ':');
    const b = [];
    if (r.color) b.push('color = ' + q(r.color));
    if (r.alpha !== '' && r.alpha != null) b.push('alpha = ' + (+r.alpha || 0));
    if (r.labelColor) b.push('label_color = ' + q(r.labelColor));
    if (r.text) b.push('text = ' + q(r.text));
    if (r.vis === 'hide') b.push('hide');
    if (r.vis === 'show') b.push('show');
    if (!b.length) b.push('pass');
    b.forEach(x => L.push('    ' + x));
  });
  return L.join(NL);
}
function migrate(p) {
  (p.modules || []).forEach(m => (m.elements || []).forEach(e => {
    if (e.rules && e.rules.length && !(e.code || '').trim()) { e.code = rulesToCode(e.rules); e.rules = []; }
  }));
  return p;
}
const _fixS = fixProject;
fixProject = function (p) { return migrate(_fixS(p)); };
migrate(P);

// preview
const _drawElS = drawEl;
drawEl = function (e, m, v, pressed) {
  const src = pySource(e);
  if (!src) return _drawElS(e, m, v, pressed);
  const plain = { ...e, rules: [], lit: 'none' }, c = pyGet(src);
  if (c.err) return _drawElS(plain, m, v, false);
  let st = {};
  try { st = pyRun(c.prog, v, {}); } catch (x) { }
  if (st.hide) return;
  if ('color' in st) plain.color = pyColor(st.color);
  if ('text' in st) { if (e.type === 'text') plain.text = pyS(st.text); else if (e.type === 'button') plain.label = pyS(st.text); }
  if ('labelColor' in st && e.type === 'button') plain.labelColor = pyColor(st.labelColor);
  if ('alpha' in st) {
    const a = Math.max(0, Math.min(100, pyN(st.alpha)));
    if (hasAlpha(e)) plain.alpha = a;
    else { ctx.save(); ctx.globalAlpha = a / 100; _drawElS(plain, m, v, false); ctx.restore(); return; }
  }
  _drawElS(plain, m, v, false);
};

// export
const _partLuaS = partLua;
partLua = function (e, m) {
  const src = pySource(e);
  if (!src) return _partLuaS(e, m);
  const c = pyGet(src);
  if (c.err) return ['-- code error, drawn without code: ' + c.err.replace(/[^ -~]/g, ' ')].concat(_partLuaS({ ...e, rules: [], lit: 'none' }, m));
  const out = _partLuaS({ ...e, lit: 'none', rules: [newRule({})] }, m);
  out.splice(2, 0, ...pyLs(c.prog, '    ', []));
  return out;
};
const _usesS = usesTiming;
usesTiming = function (m) {
  if (_usesS(m)) return true;
  return m.elements.some(e => {
    const src = pySource(e); if (!src) return false;
    const c = pyGet(src);
    return [...c.vars.keys()].some(k => TIMING.includes(k) || (P.vars || []).some(x => x.key === k));
  });
};
const _genS = genLua;
genLua = function (m) {
  let s = _genS(m);
  s = s.replace('local function SET(k, f)', scriptPre(m) + NL + 'local function SET(k, f)');
  return s.split(NL).filter(l => !/^ *V[.](blink|pulse) = /.test(l)).join(NL);
};

// ================================================================ the code box
const EXAMPLES = [
  ['Fastest lap: flash purple with the name (text part)', ['# shows only when someone sets a fastest lap', 'if {fl_new} == 1:', '    text = "FASTEST LAP  {fl_name}  {fl_time}"', '    if {blink} == 1:', '        color = "purple"', '    else:', '        color = "white"', 'else:', '    hide']],
  ['Fastest lap: pulsing purple box / button', ['if {fl_new} == 1:', '    color = "purple"', '    alpha = {pulse}', '    text = "{fl_name}"', 'else:', '    hide']],
  ['You got the fastest lap', ['if {fl_new} == 1 and {fl_me} == 1:', '    color = "purple"', '    text = "YOU SET FASTEST LAP  {fl_time}"', 'else:', '    hide']],
  ['Driver in front + gap', ['if {ahead} == "":', '    text = "LEADING"', '    color = "accent"', 'else:', '    text = "P{aheadpos} {ahead}  +{aheadgap}"']],
  ['Driver behind + gap', ['if {behind} == "":', '    hide', 'else:', '    text = "P{behindpos} {behind}  -{behindgap}"', '    if {behindgap} < 0.5:', '        color = "red"']],
  ['Gained / lost a place', ['if {pos_up} == 1:', '    color = "green"', '    text = "+{pos_gained}  passed {behind}"', 'elif {pos_down} == 1:', '    color = "red"', '    text = "lost a place to {ahead}"', 'else:', '    hide']],
  ['New best lap flash', ['if {pb_new} == 1:', '    text = "NEW BEST  {best}"', '    if {blink} == 1:', '        color = "purple"', 'else:', '    hide']],
  ['Speed colours', ['if {kmh} > 120:', '    color = "red"', 'elif {kmh} > 80:', '    color = "yellow"', 'else:', '    color = "green"']],
  ['Tyre colour + wear', ['color = {tyrename}', 'text = "{tyre} {wear}%"', 'if {wear} < 20 and {blink} == 1:', '    color = "red"']],
  ['Light up while holding W (button)', ['if {w} == 1:', '    color = "accent"', '    label_color = "black"']],
  ['Only show in a race', ['if {racing} == 0:', '    hide']]
];
const HELP = [
  'Python-style. Indent with 4 spaces (Tab works). Lower lines win.',
  '',
  'if {kmh} > 100:          compare with == != > < >= <=',
  'elif {status} == "PIT":   text goes in quotes',
  'else:',
  'if "FIN" in {status}:     in = contains',
  'and / or / not, ( ), + - * / %',
  '',
  'You can set:',
  '  color = "purple"       name, "#a053fd" or a value like {tyrename}',
  '  alpha = 50              0 to 100 (try {pulse})',
  '  text = "P{pos} {name}"  the text or button label',
  '  label_color = "black"  button label colour',
  '  hide / show',
  '',
  'Colours: accent ink dim muted purple red green yellow orange blue',
  'white black gold silver bronze diamond pink grey soft medium hard wet',
  '',
  'Functions: abs() round(x, 2) min() max() int() str() upper() lower() len()',
  'Text joins with +:  text = {ahead} + " is ahead"',
  '# starts a comment'
].join(NL);

let codeTA = null, codeLast = false;
document.addEventListener('focusin', ev => { if (ev.target !== codeTA) codeLast = false; });
const _insertValueS = insertValue;
insertValue = function (k) {
  if (codeLast && codeTA && document.body.contains(codeTA)) {
    codeTA.focus(); codeTA.setRangeText('{' + k + '}', codeTA.selectionStart, codeTA.selectionEnd, 'end'); codeTA.oninput(); return;
  }
  return _insertValueS(k);
};

function stateText(e, st) {
  if (st.hide) return 'hidden';
  const b = [];
  if ('color' in st) b.push('colour ' + pyColor(st.color));
  if ('alpha' in st) b.push('alpha ' + Math.round(pyN(st.alpha)));
  if ('text' in st) b.push('text "' + fill(pyS(st.text), demo()) + '"');
  if ('labelColor' in st) b.push('label ' + pyColor(st.labelColor));
  return b.length ? b.join(', ') : 'showing, nothing changed';
}
function codeCard(m, e) {
  const ta = h('textarea', { rows: 12, className: 'py', placeholder: 'if {fl_new} == 1:' + NL + '    color = "purple"' + NL + '    text = "FASTEST LAP {fl_name}"' + NL + 'else:' + NL + '    hide' });
  ta.value = e.code || ''; ta.spellcheck = false;
  const msg = h('div', { className: 'pymsg' });
  const paint = () => {
    const src = pySource(e);
    if (!src) { msg.className = 'pymsg'; msg.textContent = 'No code yet. Pick an example or type your own.'; return; }
    const c = pyGet(src);
    if (c.err) { msg.className = 'pymsg bad'; msg.textContent = c.err; return; }
    let st = {}; try { st = pyRun(c.prog, demo(), {}); } catch (x) { }
    msg.className = 'pymsg ok'; msg.textContent = 'OK. In the preview right now: ' + stateText(e, st);
  };
  const ins = t => { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); };
  ta.oninput = () => { e.code = ta.value; changed(false); paint(); };
  ta.onfocus = () => { codeTA = ta; codeLast = true; };
  ta.onkeydown = ev => {
    if (ev.key === 'Tab') { ev.preventDefault(); ins('    '); }
    else if (ev.key === 'Enter') {
      const before = ta.value.slice(0, ta.selectionStart), line = before.slice(before.lastIndexOf(NL) + 1);
      let ind = line.match(/^ */)[0];
      if (line.trim().endsWith(':')) ind += '    ';
      ev.preventDefault(); ins(NL + ind);
    }
  };
  const ex = h('select', {});
  ex.append(h('option', { value: '' }, 'Add an example...'));
  EXAMPLES.forEach((x, i) => ex.append(h('option', { value: String(i) }, x[0])));
  ex.onchange = () => {
    if (ex.value === '') return;
    const add = EXAMPLES[+ex.value][1].join(NL);
    ta.value = ta.value.trim() ? ta.value.replace(/ +$/, '') + NL + NL + add : add;
    ex.value = ''; ta.oninput();
  };
  const help = h('details', {}, h('summary', {}, 'How to write code'), h('pre', { className: 'pyhelp' }, HELP));
  paint();
  const tick = setInterval(() => { if (!document.body.contains(msg)) clearInterval(tick); else if (document.activeElement !== ta) paint(); }, 300);
  return sect('code', 'Code' + ((e.code || '').trim() ? ' (on)' : ''), h('div', { className: 'hint' }, 'Change this part while you drive. Click a value in Every value to drop it in where your cursor is.'), ex, ta, msg, help);
}
OPEN.code = true;
const _renderSideS = renderSide;
renderSide = function () {
  _renderSideS();
  const S = $('side'), m = M(); if (!m) return;
  const old = [...S.children].find(d => d.querySelector && d.querySelector('summary') && d.querySelector('summary').textContent.startsWith('Blocks'));
  const e = m.elements[sel];
  if (e) { const card = codeCard(m, e); if (old) old.replaceWith(card); else S.append(card); }
  else if (old) old.remove();
};

document.head.append(h('style', {}, `
textarea.py{width:100%;box-sizing:border-box;font-family:Consolas,monospace;font-size:12px;line-height:1.45;background:#0d0d11;color:#e6e6e0;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:8px;tab-size:4;white-space:pre;overflow:auto;resize:vertical}
.pymsg{font-size:12px;margin:4px 0 6px;color:#8a8a82}
.pymsg.ok{color:var(--acc)}
.pymsg.bad{color:#ff6b6b}
pre.pyhelp{font-size:11px;white-space:pre-wrap;color:#c3c2b7;background:rgba(255,255,255,.04);padding:6px;border-radius:6px}
`));

renderAll();
