// Text parts can have their own box behind them that grows with the text.
// Loaded after tt.js. Wraps text(), box(), drawEl(), partCard(), partLua() and genLua().

const TB_DEF = { bg: false, bgColor: '#000000', bgAlpha: 60, bgPadX: 3, bgPadY: 2, bgRadius: 2, bgCorners: 'all', bgBorder: 0, bgBorderColor: 'accent', bgBorderAlpha: 100, bgMinW: 0 };
function tbDefaults(e) { for (const k in TB_DEF) if (e[k] === undefined) e[k] = TB_DEF[k]; return e; }

// Same maths as TB() in the Lua. full = text advance width already multiplied by scale.
function tbRect(e, x, y, full, sc, align) {
  if (!(full > 0)) return null;
  const px = +e.bgPadX || 0, py = +e.bgPadY || 0, mw = +e.bgMinW || 0;
  const vis = full - sc;
  const x0 = align === 'right' ? x - full : align === 'center' ? x - Math.floor(full / 2) : x;
  let w = vis + px * 2, bx = x0 - px;
  if (w < mw) {
    if (align === 'right') bx -= mw - w;
    else if (align === 'center') bx -= Math.floor((mw - w) / 2);
    w = mw;
  }
  return { x: bx, y: y - py, w, h: Math.round(7 * sc) + py * 2 };
}

// ---------------------------------------------------------------- preview
let TB_CUR = null;
const _tbText = text;
text = function (s, x, y, c, sc, bold, align, shadow) {
  const cur = TB_CUR; TB_CUR = null;
  if (cur && cur.e.bg) {
    let full;
    if (MCF.ready) full = mcWidth(s, bold) * sc;
    else { ctx.font = font(sc, bold); full = ctx.measureText(s).width / Z; }
    const e = cur.e, m = cur.m, r = tbRect(e, x, y, full, sc, align);
    if (r) shape(r.x, r.y, r.w, r.h, e.bgRadius, rgba(e.bgColor, e.bgAlpha, m), e.bgBorder, rgba(e.bgBorderColor, e.bgBorderAlpha, m), e.bgCorners);
  }
  return _tbText(s, x, y, c, sc, bold, align, shadow);
};

const _tbDraw = drawEl;
drawEl = function (e, m, v, pressed) {
  if (e.type === 'text' && e.bg) { tbDefaults(e); TB_CUR = { e, m }; }
  try { return _tbDraw(e, m, v, pressed); } finally { TB_CUR = null; }
};

// selection / snapping / centre buttons use the box, not just the letters
const _tbBox = box;
box = function (e, v) {
  const b = _tbBox(e, v);
  if (e.type !== 'text' || !e.bg) return b;
  tbDefaults(e);
  return tbRect(e, e.x, e.y, b.w, e.scale || 1, e.align) || b;
};

// ---------------------------------------------------------------- inspector
const _tbCard = partCard;
partCard = function (m, e) {
  const d = _tbCard(m, e);
  if (e.type !== 'text') return d;
  tbDefaults(e);
  const k = [h('div', { className: 'hint', style: 'margin-top:10px;font-weight:bold' }, 'Box behind the text'),
    fld('Box behind', e, 'bg', 'check', { rebuild: true })];
  if (e.bg) k.push(
    colFld('Box colour', e, 'bgColor'), fldR('Box opacity %', e, 'bgAlpha', 0, 100, 1),
    fldR('Space left/right', e, 'bgPadX', 0, 30, 1), fldR('Space top/bottom', e, 'bgPadY', 0, 15, 1),
    fldR('Box roundness', e, 'bgRadius', 0, 12, 1), fld('Round which', e, 'bgCorners', 'select', { options: CORNERS }),
    fldR('Box outline', e, 'bgBorder', 0, 4, 1), colFld('Box outline colour', e, 'bgBorderColor'), fldR('Outline opacity %', e, 'bgBorderAlpha', 0, 100, 1),
    fldR('Smallest box width', e, 'bgMinW', 0, 300, 1),
    h('div', { className: 'hint' }, 'The box grows with the text. Set Line up to Centre and it grows out both sides evenly.'));
  d.append(...k);
  return d;
};

// ---------------------------------------------------------------- Lua
function tbArgs(e, m) {
  tbDefaults(e);
  const rgb = '0x' + hex6(e.bgColor, m).replace('#', '').toUpperCase();
  const a = Math.round(Math.max(0, Math.min(100, +e.bgAlpha || 0)) * 2.55);
  return [rgb, a, num(e.bgPadX), num(e.bgPadY), num(e.bgRadius), num(e.bgBorder), argb(e.bgBorderColor, e.bgBorderAlpha, m),
    bool(e.bgCorners !== 'right'), bool(e.bgCorners !== 'left'), num(e.bgMinW)].join(', ');
}

const _tbPart = partLua;
partLua = function (e, m) {
  const out = _tbPart(e, m);
  if (e.type !== 'text' || !e.bg) return out;
  const extra = tbArgs(e, m);
  return out.map(line => {
    const t = line.trimStart();
    if (!(t.startsWith('T(') && t.endsWith(')'))) return line;
    return line.slice(0, line.length - t.length) + 'TB(' + t.slice(2, -1) + ', ' + extra + ')';
  });
};

function tbWidthLua(m) {
  const cps = new Set();
  for (let i = 32; i < 127; i++) cps.add(i);
  for (const ch of JSON.stringify(m.elements) + '\u25cf\u2022\u25b2\u25bc\u00b0\u00b1\u2191\u2193') { const cp = ch.codePointAt(0); if (cp > 126) cps.add(cp); }
  const parts = [];
  [...cps].sort((a, b) => a - b).forEach(cp => {
    const g = MCF.ready ? MCF.glyphs[String.fromCodePoint(cp)] : null;
    const adv = cp === 32 ? 4 : g ? g.adv : 6;
    if (adv !== 6) parts.push('[' + cp + ']=' + adv);
  });
  const rows = [];
  for (let i = 0; i < parts.length; i += 12) rows.push('    ' + parts.slice(i, i + 12).join(', ') + ',');
  return rows.join(NL);
}

function tbLua(m) {
  return [
    '-- text width in GUI pixels, the same way Minecraft lays it out',
    'local TBW = {', tbWidthLua(m), '}',
    'local function TBWIDTH(s)',
    '    local w, b, i, n = 0, false, 1, #s',
    '    while i <= n do',
    '        local c = string.byte(s, i)',
    '        if c == 194 and string.byte(s, i + 1) == 167 then',
    '            local k = string.lower(string.sub(s, i + 2, i + 2))',
    '            if k == "l" then b = true elseif k == "r" or (k ~= "" and string.find("0123456789abcdef", k, 1, true)) then b = false end',
    '            i = i + 3',
    '        else',
    '            local cp, len = c, 1',
    '            local b1, b2, b3 = (string.byte(s, i + 1) or 128) % 64, (string.byte(s, i + 2) or 128) % 64, (string.byte(s, i + 3) or 128) % 64',
    '            if c >= 240 then cp, len = (c % 8) * 262144 + b1 * 4096 + b2 * 64 + b3, 4',
    '            elseif c >= 224 then cp, len = (c % 16) * 4096 + b1 * 64 + b2, 3',
    '            elseif c >= 192 then cp, len = (c % 32) * 64 + b1, 2 end',
    '            w = w + (TBW[cp] or 6) + (b and 1 or 0)',
    '            i = i + len',
    '        end',
    '    end',
    '    return w',
    'end',
    '-- text with a box behind it that grows with the text',
    'local function TB(x, y, s, c, a, sc, sh, bg, ba, px, py, r, bw, bc, cl, cr, mw)',
    '    local full = TBWIDTH(s) * sc',
    '    if full > 0 then',
    '        local x0 = x',
    '        if a == "TOP_RIGHT" then x0 = x - full elseif a == "TOP_CENTER" then x0 = x - math.floor(full / 2) end',
    '        local w, bx = full - sc + px * 2, x0 - px',
    '        if w < mw then',
    '            if a == "TOP_RIGHT" then bx = bx - (mw - w) elseif a == "TOP_CENTER" then bx = bx - math.floor((mw - w) / 2) end',
    '            w = mw',
    '        end',
    '        local k = math.floor(c / 16777216) / 255',
    '        SH(bx, y - py, w, math.floor(7 * sc + 0.5) + py * 2, r, math.floor(ba * k + 0.5) * 16777216 + bg, bw, bc, cl, cr)',
    '    end',
    '    T(x, y, s, c, a, sc, sh)',
    'end'
  ].join(NL);
}

const _tbGen = genLua;
genLua = function (m) {
  const s = _tbGen(m);
  if (!m.elements.some(e => !e.hidden && e.type === 'text' && e.bg)) return s;
  const L = s.split(NL);
  const i = L.findIndex(l => l.startsWith('offsetScale(') || l.startsWith('offsetPosition('));
  if (i < 0) return s;
  L.splice(i, 0, tbLua(m), '');
  return L.join(NL);
};

// ---------------------------------------------------------------- code: box_color / box_alpha
Object.assign(PY_SET, { box_color: 'boxColor', box_colour: 'boxColor', boxcolor: 'boxColor', box_alpha: 'boxAlpha', box_opacity: 'boxAlpha', boxalpha: 'boxAlpha' });

// preview: run the code once more to pick up the box settings
const _tbDraw2 = drawEl;
drawEl = function (e, m, v, pressed) {
  if (e.type === 'text' && e.bg) {
    const src = pySource(e);
    if (src) {
      const c = pyGet(src);
      if (!c.err) {
        let st = {};
        try { st = pyRun(c.prog, v, {}); } catch (x) { }
        if ('boxColor' in st || 'boxAlpha' in st) {
          const e2 = { ...tbDefaults(e) };
          if ('boxColor' in st) e2.bgColor = pyColor(st.boxColor);
          if ('boxAlpha' in st) e2.bgAlpha = Math.max(0, Math.min(100, pyN(st.boxAlpha)));
          const r = _tbDraw2(e, m, v, pressed);
          return r;
        }
      }
    }
  }
  return _tbDraw2(e, m, v, pressed);
};

// the text() hook reads TB_CUR, so swap in the code-adjusted copy there
const _tbDraw3 = drawEl;
let TB_ST = null;
drawEl = function (e, m, v, pressed) {
  TB_ST = null;
  if (e.type === 'text' && e.bg) {
    const src = pySource(e);
    if (src) {
      const c = pyGet(src);
      if (!c.err) { try { TB_ST = pyRun(c.prog, v, {}); } catch (x) { TB_ST = null; } }
    }
  }
  try { return _tbDraw3(e, m, v, pressed); } finally { TB_ST = null; }
};
const _tbText2 = text;
text = function (s, x, y, c, sc, bold, align, shadow) {
  if (TB_CUR && TB_ST && ('boxColor' in TB_ST || 'boxAlpha' in TB_ST)) {
    const e2 = { ...TB_CUR.e };
    if ('boxColor' in TB_ST) e2.bgColor = pyColor(TB_ST.boxColor);
    if ('boxAlpha' in TB_ST) e2.bgAlpha = Math.max(0, Math.min(100, pyN(TB_ST.boxAlpha)));
    TB_CUR = { e: e2, m: TB_CUR.m };
  }
  return _tbText2(s, x, y, c, sc, bold, align, shadow);
};

const _tbState = stateText;
stateText = function (e, st) {
  let s = _tbState(e, st);
  if (st.hide) return s;
  const b = [];
  if ('boxColor' in st) b.push('box ' + pyColor(st.boxColor));
  if ('boxAlpha' in st) b.push('box alpha ' + Math.round(pyN(st.boxAlpha)));
  if (!b.length) return s;
  return (s === 'showing, nothing changed' ? '' : s + ', ') + b.join(', ');
};

// Lua: same as script.js pyLs plus the two box settings
pyLs = function (body, ind, out) {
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
      else if (s.k === 'boxColor') out.push(ind + 'BC = COL(' + x + ')');
      else if (s.k === 'boxAlpha') out.push(ind + 'BA = math.floor(math.max(0, math.min(100, N(' + x + '))) * 2.55 + 0.5)');
    } else if (s.s === 'hide') out.push(ind + 'HID = true');
    else if (s.s === 'show') out.push(ind + 'HID = false');
  });
  return out;
};

// Lua: give boxed text parts with code their own BC / BA locals and use them in TB()
const _tbPart2 = partLua;
partLua = function (e, m) {
  const out = _tbPart2(e, m);
  if (e.type !== 'text' || !e.bg || out[0] !== 'do') return out;
  tbDefaults(e);
  const rgb = '0x' + hex6(e.bgColor, m).replace('#', '').toUpperCase();
  const a = String(Math.round(Math.max(0, Math.min(100, +e.bgAlpha || 0)) * 2.55));
  const res = out.map(line => {
    const t = line.trimStart();
    if (!t.startsWith('TB(')) return line;
    return line.replace('TB(', 'TB(').split(', ' + rgb + ', ' + a + ', ').join(', BC, BA, ');
  });
  res.splice(2, 0, '    local BC, BA = ' + rgb + ', ' + a);
  return res;
};

renderAll();
