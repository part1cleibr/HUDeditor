// Lua export, zip writer and project files for the part1cle HUD maker
const ls = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ') + '"';
const ALIGN = { left: 'TOP_LEFT', right: 'TOP_RIGHT', center: 'TOP_CENTER' };
const num = n => { n = +n || 0; return Number.isInteger(n) ? String(n) : String(+n.toFixed(3)); };
const bool = b => (b ? 'true' : 'false');
function luaText(s, bold) { return (bold ? 'BOLD .. ' : '') + (/\{[\w:]+\}/.test(s) ? 'fill(' + ls(s) + ')' : ls(s)); }

const LUA_HELPERS = `
local function fill(s)
    return (string.gsub(s, "{([%w_:]+)}", function(k) return V[k] or ("{" .. k .. "}") end))
end
local function clamp(v) if v < 0 then return 0 elseif v > 1 then return 1 end return v end
local function R(x, y, w, h, c)
    if w <= 0 or h <= 0 then return end
    offsetPosition(x, y, function() renderRect(w, h, c, "TOP_LEFT") end)
end
local function T(x, y, s, c, a, sc, sh)
    offsetPosition(x, y, function()
        if sc ~= 1 then offsetScale(sc, sc, function() renderText(s, c, sh, a) end)
        else renderText(s, c, sh, a) end
    end)
end
local function INS(row, h, r)
    if r <= 0 then return 0 end
    local i
    if row < r then i = row elseif row >= h - r then i = h - 1 - row else return 0 end
    local d = r - i - 0.5
    return r - math.floor(math.sqrt(r * r - d * d))
end
-- rounded box: x, y, width, height, roundness, colour, outline, outline colour, round left, round right
local function SH(x, y, w, h, r, c, b, bc, cl, cr)
    w = math.floor(w); h = math.floor(h)
    if w <= 0 or h <= 0 then return end
    r = math.max(0, math.min(math.floor(r), math.floor(w / 2), math.floor(h / 2)))
    b = math.floor(b or 0)
    if b <= 0 then
        if r == 0 then R(x, y, w, h, c) return end
        for i = 0, r - 1 do
            local o = INS(i, h, r)
            local l = cl and o or 0
            local rr = cr and o or 0
            R(x + l, y + i, w - l - rr, 1, c)
            R(x + l, y + h - 1 - i, w - l - rr, 1, c)
        end
        R(x, y + r, w, h - 2 * r, c)
        return
    end
    local ir = math.max(0, r - b)
    local top = math.max(r, b + ir)
    for row = 0, h - 1 do
        if row < top or row >= h - top then
            local o = INS(row, h, r)
            local ol = cl and o or 0
            local orr = cr and o or 0
            if row < b or row >= h - b then
                R(x + ol, y + row, w - ol - orr, 1, bc)
            else
                local ii = INS(row - b, h - 2 * b, ir)
                local il = math.max(ol, b + (cl and ii or 0))
                local irr = math.max(orr, b + (cr and ii or 0))
                R(x + ol, y + row, il - ol, 1, bc)
                R(x + w - irr, y + row, irr - orr, 1, bc)
                R(x + il, y + row, w - il - irr, 1, c)
            end
        end
    end
    R(x, y + top, b, h - 2 * top, bc)
    R(x + w - b, y + top, b, h - 2 * top, bc)
    R(x + b, y + top, w - 2 * b, h - 2 * top, c)
end
`;

function elLua(e, m) {
  const cl = bool(e.corners !== 'right'), cr = bool(e.corners !== 'left');
  const g = `${num(e.x)}, ${num(e.y)}, ${num(e.w)}, ${num(e.h)}, ${num(e.radius)}`;
  if (e.type === 'text') return [`T(${num(e.x)}, ${num(e.y)}, ${luaText(e.text, e.bold)}, ${argb(e.color, 100, m)}, "${ALIGN[e.align] || 'TOP_LEFT'}", ${num(e.scale || 1)}, ${bool(e.shadow)})`];
  if (e.type === 'box') return [`SH(${g}, ${argb(e.color, e.alpha, m)}, ${num(e.border)}, ${argb(e.borderColor, e.borderAlpha, m)}, ${cl}, ${cr})`];
  if (e.type === 'bar') {
    const b = BARS[e.value] || BARS.speed;
    return [`SH(${g}, ${argb(e.track, e.trackAlpha, m)}, 0, 0, true, true)`,
      `SH(${num(e.x)}, ${num(e.y)}, math.floor(${num(e.w)} * clamp(${b[1]} / ${num(e.max || 1)}) + 0.5), ${num(e.h)}, ${num(e.radius)}, ${argb(e.color, 100, m)}, 0, 0, true, true)`];
  }
  if (e.type === 'button') {
    const sh = c => `SH(${g}, ${c}, ${num(e.border)}, ${argb(e.borderColor, e.borderAlpha, m)}, ${cl}, ${cr})`;
    const tx = c => `T(${num(e.x + Math.floor(e.w / 2))}, ${num(labelY(e))}, ${luaText(e.label, e.bold)}, ${c}, "TOP_CENTER", ${num(e.scale || 1)}, false)`;
    const normal = [sh(argb(e.color, e.alpha, m)), tx(argb(e.labelColor, 100, m))];
    if (!KEYS[e.lit]) return normal;
    return [`if ${KEYS[e.lit]} then`, '    ' + sh(argb(e.litColor, 100, m)), '    ' + tx(argb(e.litLabel, 100, m)), 'else', '    ' + normal[0], '    ' + normal[1], 'end'];
  }
  return [];
}

function genLua(m) {
  const vis = m.elements.filter(e => !e.hidden);
  const timing = m.show === 'race' || /\{(pos|racers|lap|laps|event)\}/.test(JSON.stringify([m.title, vis]));
  const L = ['-- ' + m.name + ', made with the part1cle HUD maker', 'runOutOfBoat = ' + (m.show === 'boat' ? 'false' : 'true')];
  if (timing) L.push('hookTimingSystemScoreboardForRaces = true', 'hookTimingSystemScoreboardForTimeTrials = true');
  L.push('', 'local BOLD = "\\194\\167l"', 'local ACCENT = ' + argb('accent', 100, m), '',
    'local S = speed or 0', 'V = {}',
    'V.kmh = string.format("%d", math.floor(S * 3.6 + 0.5))', 'V.speed = V.kmh',
    'V.mph = string.format("%d", math.floor(S * 2.237 + 0.5))', 'V.ms = string.format("%.1f", S)',
    'V.drift = string.format("%d", math.floor(math.abs(driftAngle or 0) + 0.5))',
    'V.g = string.format("%.1f", math.abs(gForce or 0))',
    'V.turn = string.format("%d", math.floor(math.abs(angularVelocity or 0) + 0.5))',
    'V.fps = string.format("%d", math.floor(fps or 0))', 'V.ping = string.format("%d", math.floor(ping or 0))',
    'V.level = tostring(xpLevel or 0)', 'V.name = playerName or ""',
    'PBH_TOP = math.max(PBH_TOP or 0, S * 3.6)', 'V.top = string.format("%d", math.floor(PBH_TOP + 0.5))');
  if (timing) {
    L.push('V.pos, V.racers, V.lap, V.laps, V.event = "-", "-", "-", "-", ""', 'local racing = false', 'local ts = timingSystemScoreboard',
      'if type(ts) == "table" and type(ts.rows) == "table" then', '    local n = 0', '    for _, r in pairs(ts.rows) do', '        n = n + 1',
      '        if r.player_name == playerName then', '            racing = true',
      '            if r.position then V.pos = tostring(r.position) end', '            if r.laps then V.lap = tostring(r.laps + 1) end', '        end', '    end',
      '    if n > 0 then V.racers = tostring(n) end', '    if type(ts.extra) == "table" then',
      '        if ts.extra.total_laps then V.laps = tostring(ts.extra.total_laps) end',
      '        if ts.extra.main_title then V.event = tostring(ts.extra.main_title) end', '    end', 'end',
      'if editorMode then', '    racing = true', '    V.pos, V.racers, V.lap, V.laps = "2", "8", "3", "5"', '    if V.event == "" then V.event = "Race" end', 'end');
    if (m.show === 'race') L.push('if not racing then return end');
  }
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
  if (m.title) { L.push(J + `T(${PAD}, 3, ${luaText(m.title, true)}, ACCENT, "TOP_LEFT", 1, false)`, J + `R(2, 13, ${W - 4}, 1, 0x33FFFFFF)`); }
  vis.forEach(e => elLua(e, m).forEach(s => L.push(J + s)));
  L.push(I + 'end)');
  if (sc !== 1) L.push('end)');
  return L.join('\n') + '\n';
}

function updateLua() { const m = M(); $('lua').value = m ? genLua(m) : ''; }
// Typed Lua becomes the module's own source (m.raw), so it is exported exactly as written.
function setRawLua(text) { const m = M(); if (!m) return; if (text.trim() === '') delete m.raw; else m.raw = text; commit(); }
function toggleLua() { const t = $('lua'); t.style.display = t.style.display === 'block' ? 'none' : 'block'; }

// ---------------------------------------------------------------- files
function dl(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), d = f.data, crc = crc32(d);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, d.length, true);
    lh.setUint32(22, d.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), name, d);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, d.length, true); ch.setUint32(24, d.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), name);
    off += 30 + name.length + d.length;
  }
  const csize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, csize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}
function downloadPack() {
  const enc = new TextEncoder(), folder = slug(P.folder || 'part1cle'), used = {};
  const files = [{ name: 'pack.mcmeta', data: enc.encode(JSON.stringify({ pack: { pack_format: 46, supported_formats: [34, 99], description: 'part1cle HUD modules for BBBoatHud' } }, null, 2)) }];
  P.modules.forEach(m => { let s = slug(m.name); while (used[s]) s += '_2'; used[s] = 1; files.push({ name: `assets/bb_boat_hud/bb_boat_hud_modules/${folder}/${s}.lua`, data: enc.encode(genLua(m)) }); });
  dl(zip(files), slug(P.packName || P.folder || 'part1cle') + '_hud.zip');
}
function downloadLua() { const m = M(); if (m) dl(new Blob([genLua(m)], { type: 'text/plain' }), slug(m.name) + '.lua'); }
function saveProject() { dl(new Blob([JSON.stringify(P, null, 2)], { type: 'application/json' }), slug(P.folder || 'part1cle') + '_project.json'); }
function openFile(f) {
  if (!f) return;
  f.text().then(t => {
    try { P = fixProject(JSON.parse(t)); cur = 0; sel = -1; save(); commit(); renderAll(); }
    catch (e) { alert('That file is not a HUD maker project: ' + e.message); }
  });
}
window.addEventListener('dragover', ev => ev.preventDefault());
window.addEventListener('drop', ev => { ev.preventDefault(); const f = ev.dataTransfer.files[0]; if (f) openFile(f); });
