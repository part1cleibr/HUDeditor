// part1cle time trial timer: one run start to finish, checkpoint splits, best run, best possible, medal pace (kept per track)

GROUPS.push('Time trial timer');

const TT_G = GROUPS.length - 1;

const TT_VARS = {

  tt_time: ['Run time (running, holds the final time for 5s)', '0:31.204', 'TM(TT.cur)', TT_G],

  tt_last: ['Last finished run', '0:48.771', 'TM(TT.last)', TT_G],

  tt_best: ['Best run this session (this track)', '0:48.102', 'TM(TT.best)', TT_G],

  tt_possible: ['Best possible run (best sectors added up)', '0:47.860', 'TM(TTPOSS())', TT_G],

  tt_delta: ['Delta to your best run at the last checkpoint (- = faster)', '-0.142', 'TTSG(TT.delta)', TT_G],

  tt_split: ['Last checkpoint split time', '0:24.310', 'TM(TT.split)', TT_G],

  tt_sector: ['Last sector time', '8.044', 'TM(TT.sector)', TT_G],

  tt_sectordelta: ['Last sector vs your best sector (- = faster)', '-0.031', 'TTSG(TT.secd)', TT_G],

  tt_sectorbest: ['Last sector was your best ever (1 or 0)', 1, 'YN(TT.secBest)', TT_G],

  tt_sectornum: ['Number of the last sector', 3, 'TT.sectorN or ""', TT_G],

  tt_medal: ['Next medal you are chasing', 'diamond', 'MEDAL(true) or ""', TT_G],

  tt_medalgap: ['Pace vs the next medal time (- = on pace)', '+0.208', 'TTSG(TTMG())', TT_G],

  tt_running: ['A run is going (1 or 0)', 1, 'YN(TT.start ~= nil)', TT_G],

  tt_new: ['Just crossed a checkpoint (1 for 3s)', 0, 'YN(NOW - TT.evt < 3)', TT_G],

  tt_finish: ['Just finished a run (1 for 5s)', 0, 'YN(NOW - TT.fint < 5)', TT_G],

  tt_newbest: ['Just set a new best run (1 for 5s)', 0, 'YN(NOW - TT.pbt < 5)', TT_G],

  tt_runs: ['Runs finished this session', 4, 'TT.runs', TT_G],
  tt_pb: ['Your BoatLabs PB / comparing time on this track', '0:47.990', 'TM(BL and BL.best)', TT_G],
  tt_cp: ['Checkpoints passed this run', 3, '(BL and BL.cp) or ""', TT_G],
  tt_cps: ['Checkpoints on this track', 6, '(BL and BL.cps) or ""', TT_G],
  tt_bridge: ['part1cle bridge mod installed (1 or 0)', 1, 'YN(type(boatlabs) == "function")', TT_G],
  tt_dbg: ['Debug: what the bridge mod sees', 'bridge 1 on 1 run 1 t 31204 cp 3/6 d -142 err nil', '"bridge " .. YN(type(boatlabs) == "function") .. " on " .. YN(BL ~= nil) .. " run " .. YN(BL ~= nil and BL.running) .. " t " .. tostring(BL and BL.time) .. " cp " .. tostring(BL and BL.cp) .. "/" .. tostring(BL and BL.cps) .. " d " .. tostring(BL and BL.delta) .. " err " .. tostring(BL and BL.error)', TT_G]

};

Object.assign(VARS, TT_VARS);

Object.keys(TT_VARS).forEach(k => TIMING.push(k));



const TT_LUA = [

  '-- part1cle time trial timer',

  'PBH_TT = PBH_TT or {}',

  'local TTK = tostring(ex.main_title or "track")',

  'local TT = PBH_TT[TTK]',

  'if not TT then TT = { bestSplits = {}, bestSec = {}, splits = {}, runs = 0, evt = -1000000, pbt = -1000000, fint = -1000000 }; PBH_TT[TTK] = TT end',

  'local ttCp, ttAtt, ttFin, ttPb = me.checkpoints, ex.attempts, ex.completions, me.tt_time',

  'if type(ttCp) ~= "number" then ttCp = nil end',

  'if type(ttAtt) ~= "number" then ttAtt = nil end',

  'if type(ttFin) ~= "number" then ttFin = nil end',

  'if type(ttPb) ~= "number" then ttPb = nil end',
  'local BL = (type(boatlabs) == "function") and boatlabs() or nil',
  'if type(BL) ~= "table" or not BL.active then BL = nil end',
  'if BL and (BL.running or BL.finished or (BL.time or 0) > 0) and type(hideBoatLabsTimer) == "function" then hideBoatLabsTimer() end',
  'local ttOv = nil',
  'do',
  '    local om = type(overlayMessage) == "string" and string.gsub(overlayMessage, "\\194\\167.", "") or ""',
  '    local a, b, c = string.match(om, "(%d+):(%d%d)%.(%d%d%d)")',
  '    if a then ttOv = (tonumber(a) * 60 + tonumber(b)) * 1000 + tonumber(c) else',
  '        local s2, c2 = string.match(om, "(%d+)%.(%d%d%d)")',
  '        if s2 then ttOv = tonumber(s2) * 1000 + tonumber(c2) end',
  '    end',
  'end',

  'local function TTSPL(t, replace)',

  '    local i = #TT.splits + 1',

  '    if replace and i > 1 then i = i - 1 end',

  '    TT.splits[i] = t',

  '    local sec = t - (TT.splits[i - 1] or 0)',

  '    local bs, b = TT.bestSplits[i], TT.bestSec[i]',

  '    TT.split = t; TT.sector = sec; TT.sectorN = i',

  '    if bs then TT.delta = t - bs else TT.delta = nil end',

  '    if b then TT.secd = sec - b else TT.secd = nil end',

  '    TT.secBest = (b == nil or sec < b)',

  '    if b == nil or sec < b then TT.bestSec[i] = sec end',

  '    TT.evt = NOW',

  'end',

  'local function TTDONE()',

  '    local t = (NOW - TT.start) * 1000',

  '    TTSPL(t, NOW - TT.evt < 0.4 and #TT.splits > 0)',

  '    TT.last = t; TT.final = t; TT.runs = TT.runs + 1; TT.nsec = #TT.splits; TT.fint = NOW',

  '    if TT.best == nil or t < TT.best then',

  '        TT.best = t; TT.pbt = NOW; TT.bestSplits = {}',

  '        for i, s in ipairs(TT.splits) do TT.bestSplits[i] = s end',

  '    end',

  '    TT.start = nil',

  'end',

  'if BL then',
  '    local blt = BL.time or 0',
  '    if BL.running then',
  '        if not TT.blRun or (TT.blT and blt < TT.blT - 100) then TT.splits = {}; TT.split = nil; TT.sector = nil; TT.sectorN = nil; TT.delta = nil; TT.secd = nil end',
  '        TT.start = NOW - blt / 1000',
  '        local sp = BL.splits or {}',
  '        while #TT.splits < #sp do TTSPL(sp[#TT.splits + 1]) end',
  '        if BL.delta then TT.delta = BL.delta end',
  '    elseif TT.blRun and TT.start and (BL.finished or (BL.last and BL.last ~= TT.blLast)) then',
  '        TT.start = NOW - ((BL.finished and BL.time) or BL.last or 0) / 1000',
  '        TTDONE()',
  '        if BL.delta then TT.delta = BL.delta end',
  '    elseif not BL.running then TT.start = nil end',
  '    TT.blRun = BL.running; TT.blT = blt; TT.blLast = BL.last',
  'end',
  'if not BL and TT.seen then',

  '    local fin = (ttFin ~= nil and TT.fin ~= nil and ttFin > TT.fin) or (ttPb ~= nil and TT.pb ~= nil and ttPb < TT.pb)',

  '    if ttFin == nil and ttCp ~= nil and TT.cp ~= nil and ex.total_checkpoints and ttCp >= ex.total_checkpoints and ttCp > TT.cp then fin = true end',

  '    local newRun = (ttAtt ~= nil and TT.att ~= nil and ttAtt > TT.att) or (ttCp ~= nil and TT.cp ~= nil and ttCp < TT.cp) or (ttCp == 0 and TT.cp == nil)',

  '    if fin and TT.start then',

  '        TTDONE()',

  '    elseif newRun then',

  '        TT.splits = {}; TT.start = NOW; TT.split = nil; TT.sector = nil; TT.sectorN = nil; TT.delta = nil; TT.secd = nil',

  '    elseif ttCp ~= nil and TT.cp ~= nil and ttCp > TT.cp and TT.start then',

  '        TTSPL((NOW - TT.start) * 1000)',

  '    end',

  'end',

  'if not BL and ttOv ~= nil and TT.ovPrev ~= nil and ttOv ~= TT.ovPrev then',
  '    if not TT.start or ttOv < TT.ovPrev then TT.splits = {}; TT.split = nil; TT.sector = nil; TT.sectorN = nil; TT.delta = nil; TT.secd = nil end',
  '    TT.start = NOW - ttOv / 1000',
  'end',
  'TT.ovPrev = ttOv',
  'TT.seen = true; TT.cp = ttCp; TT.att = ttAtt; TT.fin = ttFin; TT.pb = ttPb',

  'if TT.start then TT.cur = (NOW - TT.start) * 1000 elseif NOW - TT.fint < 5 then TT.cur = TT.final else TT.cur = nil end',

  'local function TTSG(d) if type(d) ~= "number" then return "" end return (d < 0 and "-" or "+") .. GP(d) end',

  'local function TTPOSS()',

  '    if not TT.nsec then return nil end',

  '    local s = 0',

  '    for i = 1, TT.nsec do if not TT.bestSec[i] then return nil end s = s + TT.bestSec[i] end',

  '    return s',

  'end',

  'local function TTMG()',

  '    local k = MEDAL(true)',

  '    if not k then return nil end',

  '    local tg = ex[k .. "_medal_time"]',

  '    if type(tg) ~= "number" then return nil end',

  '    if TT.final and NOW - TT.fint < 5 then return TT.final - tg end',

  '    local i = TT.sectorN',

  '    if not TT.start or not i or not TT.split or not TT.best or not TT.bestSplits[i] then return nil end',

  '    return TT.split - TT.bestSplits[i] * tg / TT.best',

  'end'

].join(NL);



const _genTT = genLua;

genLua = function (m) {

  let s = _genTT(m);

  if (/TT[.]|TTSG|TTPOSS|TTMG|\bBL\b|boatlabs/.test(s) && s.indexOf('local function SET(k, f)') >= 0) s = s.replace('local function SET(k, f)', TT_LUA + NL + 'local function SET(k, f)');

  return s;

};



// live preview: a fake 48.6s run with 6 sectors, then 4s parked on the finish

const ttFmt = s => { const mm = Math.floor(s / 60), r = s - mm * 60; return mm ? mm + ':' + (r < 10 ? '0' : '') + r.toFixed(3) : r.toFixed(3); };

const _demoTT = demo;

demo = function () {

  const v = _demoTT(), L = 48.6, N = 6, SEC = L / N, CYC = L + 4, now = performance.now() / 1000;

  const run = Math.floor(now / CYC), t = now % CYC, fin = t >= L, sn = fin ? N : Math.floor(t / SEC);

  v.tt_runs = (run % 9) + 1; v.tt_running = fin ? 0 : 1;

  v.tt_time = ttFmt(fin ? L - 0.142 : t);

  v.tt_finish = fin ? 1 : 0; v.tt_newbest = fin && run % 2 ? 1 : 0;

  if (sn > 0) {

    const d = ((sn % 2) ? -1 : 1) * (0.05 * sn + 0.021);

    v.tt_sectornum = sn; v.tt_split = ttFmt(sn * SEC + d); v.tt_sector = ttFmt(SEC + d / sn);

    v.tt_delta = (d < 0 ? '-' : '+') + Math.abs(d).toFixed(3); v.tt_sectordelta = v.tt_delta; v.tt_sectorbest = d < 0 ? 1 : 0;

    const mg = d + 0.19; v.tt_medalgap = (mg < 0 ? '-' : '+') + Math.abs(mg).toFixed(3);

  } else { v.tt_sectornum = ''; v.tt_split = '-'; v.tt_sector = '-'; v.tt_delta = ''; v.tt_sectordelta = ''; v.tt_sectorbest = 0; v.tt_medalgap = ''; }

  v.tt_new = !fin && sn > 0 && (t % SEC) < 3 ? 1 : 0;

  return v;

};



// templates

const TT_GR = ['if "-" in {tt_delta}:', '    color = green', 'else:', '    color = red'].join(NL);

const TT_MEDALC = ['if "netherite" in {tt_medal}:', '    color = "#7a5c61"', 'elif "diamond" in {tt_medal}:', '    color = "#5ee0e6"', 'elif "gold" in {tt_medal}:', '    color = "#fab219"', 'elif "silver" in {tt_medal}:', '    color = "#c8c8c8"', 'else:', '    color = "#cd7f32"'].join(NL);

function ttTimer() {

  return { name: 'Time trial timer', title: 'TIME TRIAL  CP {tt_cp}/{tt_cps}', w: 132, h: 75, show: 'race', elements: [

    T(6, 17, '{tt_time}', { bold: true, scale: 2, code: ['if {tt_newbest} == 1 and {blink} == 1:', '    color = purple', 'elif {tt_finish} == 1:', '    color = accent'].join(NL) }),

    T(126, 17, '{tt_delta}', { align: 'right', bold: true, code: TT_GR }),

    T(126, 26, 'S{tt_sectornum} {tt_sector}', { align: 'right', color: 'dim', code: ['if {tt_sectornum} == "":', '    hide', 'elif {tt_sectorbest} == 1:', '    color = purple'].join(NL) }),

    T(6, 37, 'LAST', { color: 'muted' }), T(126, 37, '{tt_last}', { align: 'right', color: 'dim' }),

    T(6, 46, 'BEST', { color: 'muted' }), T(126, 46, '{tt_best}', { align: 'right', color: 'accent' }),

    T(6, 55, 'POSSIBLE', { color: 'muted' }), T(126, 55, '{tt_possible}', { align: 'right', color: '#a053fd' }),

    T(6, 64, '{tt_medal}', { code: TT_MEDALC + NL + 'if {tt_medal} == "":' + NL + '    hide' }),

    T(126, 64, '{tt_medalgap}', { align: 'right', code: ['if "-" in {tt_medalgap}:', '    color = green', 'else:', '    color = red'].join(NL) })

  ] };

}

function ttFinish() {

  return { name: 'Finish flash', w: 120, h: 16, panel: false, bar: false, show: 'race', elements: [

    BTN(0, 0, 120, 16, 'FINISH  {tt_time}  {tt_delta}', { color: 'surface', alpha: 90, radius: 4, bold: true, code: ['if {tt_finish} == 0:', '    hide', 'elif {tt_newbest} == 1:', '    color = purple', '    text = "NEW BEST  {tt_time}"', 'elif "-" in {tt_delta}:', '    color = green', 'else:', '    color = red'].join(NL) })

  ] };

}

TEMPLATES.tttimer = ['part1cle: Time trial timer', ttTimer];

TEMPLATES.ttfinish = ['part1cle: Finish flash', ttFinish];

(function () {

  ['tttimer', 'ttfinish'].forEach(k => $('tplSel').append(h('option', { value: k }, TEMPLATES[k][0]) ));

})();

(function () {

})();

