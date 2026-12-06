// part1cle lap timer: own lap timing, splits, sectors, best possible lap (kept per track)
GROUPS.push('Lap timer');
const LT_G = GROUPS.length - 1;
const LT_VARS = {
  lt_time: ['Current lap time (running)', '0:42.318', 'TM(LT.cur)', LT_G],
  lt_last: ['Last lap time', '1:02.871', 'TM(LT.last)', LT_G],
  lt_best: ['Best lap (this track)', '1:01.904', 'TM(LT.best)', LT_G],
  lt_possible: ['Best possible lap (best sectors added up)', '1:01.512', 'TM(LTPOSS())', LT_G],
  lt_delta: ['Live delta to your best lap (- = faster)', '-0.214', 'LTSG(LT.delta)', LT_G],
  lt_split: ['Last split time', '0:31.045', 'TM(LT.split)', LT_G],
  lt_sector: ['Last sector time', '15.402', 'TM(LT.sector)', LT_G],
  lt_sectordelta: ['Last sector vs your best sector (- = faster)', '-0.088', 'LTSG(LT.secd)', LT_G],
  lt_sectorbest: ['Last sector was your best ever (1 or 0)', 1, 'YN(LT.secBest)', LT_G],
  lt_sectornum: ['Number of the last sector', 2, 'LT.sectorN or ""', LT_G],
  lt_lapnum: ['Lap number (counted by the timer)', 3, 'LT.laps + 1', LT_G],
  lt_new: ['Just crossed a split (1 for 3s)', 0, 'YN(NOW - LT.evt < 3)', LT_G],
  lt_pb: ['Just set a new best lap (1 for 5s)', 0, 'YN(NOW - LT.pbt < 5)', LT_G],
  lt_track: ['Track name the timer saves under', 'Monaco', 'LTK', LT_G]
};
Object.assign(VARS, LT_VARS);
Object.keys(LT_VARS).forEach(k => TIMING.push(k));

const LT_LUA = [
  '-- part1cle lap timer',
  'PBH_LT = PBH_LT or {}',
  'local LTK = tostring(ex.main_title or "track")',
  'local LT = PBH_LT[LTK]',
  'if not LT then LT = { bestSplits = {}, bestSec = {}, splits = {}, laps = 0, evt = -1000000, pbt = -1000000 }; PBH_LT[LTK] = LT end',
  'local ltLap, ltCp = me.laps, me.checkpoints',
  'if type(ltLap) ~= "number" then ltLap = nil end',
  'if type(ltCp) ~= "number" then ltCp = nil end',
  'local function LTSPL(t)',
  '    local i = #LT.splits + 1',
  '    LT.splits[i] = t',
  '    local sec = t - (LT.splits[i - 1] or 0)',
  '    local bs, b = LT.bestSplits[i], LT.bestSec[i]',
  '    LT.split = t; LT.sector = sec; LT.sectorN = i',
  '    if bs then LT.delta = t - bs else LT.delta = nil end',
  '    if b then LT.secd = sec - b else LT.secd = nil end',
  '    LT.secBest = (b == nil or sec < b)',
  '    if b == nil or sec < b then LT.bestSec[i] = sec end',
  '    LT.evt = NOW',
  'end',
  'if LT.seen then',
  '    local newLap = (ltLap ~= nil and LT.lap ~= nil and ltLap > LT.lap) or (ltCp ~= nil and LT.cp ~= nil and ltCp < LT.cp)',
  '    if newLap then',
  '        if LT.start then',
  '            local t = (NOW - LT.start) * 1000',
  '            LTSPL(t)',
  '            LT.last = t; LT.laps = LT.laps + 1; LT.nsec = #LT.splits',
  '            if LT.best == nil or t < LT.best then',
  '                LT.best = t; LT.pbt = NOW; LT.bestSplits = {}',
  '                for i, s in ipairs(LT.splits) do LT.bestSplits[i] = s end',
  '            end',
  '        end',
  '        LT.splits = {}; LT.start = NOW',
  '    elseif ltCp ~= nil and LT.cp ~= nil and ltCp > LT.cp and LT.start then',
  '        LTSPL((NOW - LT.start) * 1000)',
  '    end',
  'end',
  'LT.seen = true; LT.lap = ltLap; LT.cp = ltCp',
  'if LT.start then LT.cur = (NOW - LT.start) * 1000 else LT.cur = nil end',
  'local function LTSG(d) if type(d) ~= "number" then return "" end return (d < 0 and "-" or "+") .. GP(d) end',
  'local function LTPOSS()',
  '    if not LT.nsec then return nil end',
  '    local s = 0',
  '    for i = 1, LT.nsec do if not LT.bestSec[i] then return nil end s = s + LT.bestSec[i] end',
  '    return s',
  'end'
].join(NL);

const _genLT = genLua;
genLua = function (m) {
  let s = _genLT(m);
  if (/LT[.]|LTSG|LTPOSS|LTK/.test(s) && s.indexOf('local function SET(k, f)') >= 0) s = s.replace('local function SET(k, f)', LT_LUA + NL + 'local function SET(k, f)');
  return s;
};

// live preview: a fake 62.4s lap with 4 sectors
const ltFmt = s => { const mm = Math.floor(s / 60), r = s - mm * 60; return mm ? mm + ':' + (r < 10 ? '0' : '') + r.toFixed(3) : r.toFixed(3); };
const _demoLT = demo;
demo = function () {
  const v = _demoLT(), L = 62.4, SEC = L / 4, now = performance.now() / 1000;
  const lap = Math.floor(now / L), t = now % L, sn = Math.floor(t / SEC);
  v.lt_time = ltFmt(t); v.lt_lapnum = (lap % 9) + 1;
  if (sn > 0) {
    const d = ((sn % 2) ? -1 : 1) * (0.07 * sn + 0.044);
    v.lt_sectornum = sn; v.lt_split = ltFmt(sn * SEC + d); v.lt_sector = ltFmt(SEC + d / sn);
    v.lt_delta = (d < 0 ? '-' : '+') + Math.abs(d).toFixed(3); v.lt_sectordelta = v.lt_delta; v.lt_sectorbest = d < 0 ? 1 : 0;
  } else { v.lt_sectornum = 4; v.lt_split = '1:02.871'; v.lt_sector = '15.612'; v.lt_delta = '+0.967'; v.lt_sectordelta = '+0.012'; v.lt_sectorbest = 0; }
  v.lt_new = (t % SEC) < 3 && t > 3 ? 1 : 0;
  v.lt_pb = t < 5 ? 1 : 0;
  return v;
};

// template
const LT_RED = ['if "-" in {lt_delta}:', '    color = green', 'else:', '    color = red'].join(NL);
function ltTimer() {
  return { name: 'Lap timer', title: 'LAP {lt_lapnum}', w: 124, h: 66, show: 'race', elements: [
    T(6, 17, '{lt_time}', { bold: true, scale: 2, code: ['if {lt_pb} == 1 and {blink} == 1:', '    color = purple'].join(NL) }),
    T(118, 17, '{lt_delta}', { align: 'right', bold: true, code: LT_RED }),
    T(118, 26, 'S{lt_sectornum} {lt_sector}', { align: 'right', color: 'dim', code: ['if {lt_sectorbest} == 1:', '    color = purple'].join(NL) }),
    T(6, 37, 'LAST', { color: 'muted' }), T(118, 37, '{lt_last}', { align: 'right', color: 'dim' }),
    T(6, 46, 'BEST', { color: 'muted' }), T(118, 46, '{lt_best}', { align: 'right', color: 'accent' }),
    T(6, 55, 'POSSIBLE', { color: 'muted' }), T(118, 55, '{lt_possible}', { align: 'right', color: '#a053fd' })
  ] };
}
function ltSplits() {
  return { name: 'Split flash', w: 90, h: 16, panel: false, bar: false, show: 'race', elements: [
    BTN(0, 0, 90, 16, 'S{lt_sectornum}  {lt_sectordelta}', { color: 'surface', alpha: 90, radius: 4, bold: true, code: ['if {lt_new} == 0:', '    hide', 'elif {lt_sectorbest} == 1:', '    color = purple', 'elif "-" in {lt_sectordelta}:', '    color = green', 'else:', '    color = yellow'].join(NL) })
  ] };
}
// lap timer presets removed (timer not used). The {lt_...} values still work if you add them by hand.

(function () {
  ['laptimer', 'splitflash'].forEach(k => { const o = [...$('tplSel').options].find(x => x.value === k); if (o) o.remove(); });
})();
