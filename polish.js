// part1cle HUD maker polish: nicer panels, coloured code, suggestions and autofill.
(function () {

// ================================================================ looks
document.head.append(h('style', {}, `
:root{--tint:color-mix(in srgb,var(--acc) 16%,transparent);--tint2:color-mix(in srgb,var(--acc) 35%,transparent)}
*{scrollbar-width:thin;scrollbar-color:#3a3c44 transparent}
aside{scrollbar-gutter:stable}
details{background:linear-gradient(180deg,#1f2027,#1a1b21);border:1px solid #2c2e36;border-radius:12px;padding:0 12px;margin:0 0 10px;box-shadow:0 1px 0 rgba(255,255,255,.03) inset,0 4px 14px rgba(0,0,0,.18);transition:border-color .15s}
details:hover{border-color:#383a43}
details[open]{padding-bottom:12px;border-color:#34363f}
summary{padding:11px 0;font-size:13px;font-weight:650;letter-spacing:.2px;align-items:center;user-select:none}
summary::after{content:'›'!important;font-size:18px;line-height:1;color:var(--dim);transition:transform .18s,color .18s;transform:rotate(0deg)}
details[open]>summary::after{content:'›'!important;transform:rotate(90deg);color:var(--acc)}
details[open]>summary{color:var(--acc);border-bottom:1px solid #2a2c33;margin-bottom:8px}
label{font-size:12.5px;color:#cfcfc8;margin:7px 0}
input,select,textarea{background:#111217;border:1px solid #2e3038;border-radius:7px;transition:border-color .12s,box-shadow .12s}
input[type=text],input[type=number],select{height:28px;box-sizing:border-box}
input:hover,select:hover,textarea:hover{border-color:#3d3f48}
input:focus,select:focus,textarea:focus{outline:none;border-color:var(--acc);box-shadow:0 0 0 3px var(--tint)}
input[type=color]{border-radius:7px;cursor:pointer}
select{cursor:pointer}
button{border-radius:8px;transition:background .12s,border-color .12s,transform .06s,filter .12s}
button:hover{background:#2a2c34}
button:active{transform:translateY(1px)}
button.pri:hover{background:var(--acc);filter:brightness(1.08)}
button.on{background:var(--tint)}
.hint{color:#9d9d95;font-size:12px;margin:2px 0 6px}
.list div,.els div{transition:background .1s}
.list div.on,.els div.on{background:var(--tint)!important;outline:none!important;box-shadow:inset 3px 0 0 var(--acc)}
.els div{padding:6px 8px;margin:1px 0}
.els div:hover,.list div:hover{background:#24262d}
.els button{opacity:.55;border-color:transparent;background:transparent}
.els div:hover button,.els div.on button{opacity:1}
.add{gap:7px}
.add button{padding:8px 6px;font-size:12px;background:#1c1d24}
.add button:hover{background:var(--tint);border-color:var(--acc)}
.vr{padding:4px 6px;border-radius:6px}
.vr:hover{background:var(--tint)}
.vr code{background:transparent;padding:0}
.vg{border-bottom:1px solid #2a2c33;padding-bottom:3px;margin-top:12px}
code{background:#24262e}
.sw{border-radius:7px;transition:transform .1s}
.sw:hover{transform:scale(1.12)}
.row{gap:7px}

.pyed{position:relative;border-radius:8px;background:#0b0b0f;margin:6px 0}
.pyed textarea.py{position:relative;z-index:1;background:transparent!important;color:transparent!important;caret-color:#fff;border-radius:8px;min-height:180px}
.pyed textarea.py::placeholder{color:#55554f}
.pyed textarea.py::selection{background:rgba(255,255,255,.2);color:transparent}
pre.pyhl{position:absolute;inset:0;margin:0;pointer-events:none;overflow:hidden;box-sizing:border-box;border:1px solid transparent;padding:8px;font-family:Consolas,monospace;font-size:12px;line-height:1.45;white-space:pre;tab-size:4;color:#e6e6e0}
pre.pyhl .hl{min-height:1.45em}
pre.pyhl .herr{background:rgba(255,80,80,.16);box-shadow:inset 2px 0 0 #ff5a5a;margin:0 -8px;padding:0 8px}
.hk{color:#ff7ab6;font-weight:bold}
.ha{color:#ff9e64;font-weight:bold}
.hs{color:#7dcfff}
.hf{color:#e0af68}
.hn{color:#ff9e64}
.hstr{color:#c3e88d}
.hv{color:var(--acc);font-weight:bold}
.hvb{color:#ff5a5a;text-decoration:underline wavy #ff5a5a}
.hc{color:#6b6b66;font-style:italic}
.ho{color:#89ddff}
.hi{color:#e6e6e0}
.acpop{position:absolute;z-index:5;min-width:230px;max-width:320px;max-height:230px;overflow:auto;background:#17181e;border:1px solid #33353e;border-radius:9px;box-shadow:0 10px 28px rgba(0,0,0,.5);padding:4px;font-size:12px}
.aci{display:flex;align-items:center;gap:7px;padding:4px 7px;border-radius:6px;cursor:pointer;white-space:nowrap}
.aci b{font-family:Consolas,monospace;font-weight:normal;color:#e6e6e0}
.aci small{color:#8a8a82;overflow:hidden;text-overflow:ellipsis;flex:1;text-align:right}
.aci i{font-style:normal;font-size:10px;padding:1px 5px;border-radius:4px;background:#26282f;color:#aaa}
.aci.on{background:var(--tint)}
.aci.on b{color:var(--acc)}
.aci .csw{width:12px;height:12px;border-radius:3px;border:1px solid #0008;flex:none}
.acfoot{color:#6b6b66;font-size:10.5px;padding:4px 7px 2px;border-top:1px solid #26282f;margin-top:3px}
`));

// ================================================================ code colours
const KW = ['if', 'elif', 'else', 'and', 'or', 'not', 'in', 'pass'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const isW = c => /[A-Za-z_0-9]/.test(c);
const isD = c => c >= '0' && c <= '9';
const setNames = () => Object.keys(PY_SET);
const colNames = () => {
  const a = (typeof THEME_NAMES !== 'undefined' ? THEME_NAMES : ['accent', 'ink', 'dim', 'muted', 'surface']).slice();
  if (typeof PAL_HEX !== 'undefined') a.push(...Object.keys(PAL_HEX));
  return [...new Set(a)];
};
const valOk = k => (k in VARS) || isDyn(k) || (P.vars || []).some(x => x.key === k);
function colHex(n) {
  let c = '#ffffff'; try { c = pyColor(n); } catch (x) { }
  if (c[0] === '#') return c;
  const m = M(), th = Object.assign({}, THEME_DEF, P.theme || {}, (m && m.theme) || {});
  return th[c] || th[{ text: 'ink' }[c]] || '#ffffff';
}
const sp = (c, t) => '<span class="' + c + '">' + esc(t) + '</span>';
function hlStr(t) {
  const q = t[0], closed = t.length > 1 && t.endsWith(q), inner = t.slice(1, closed ? -1 : undefined);
  let col = '';
  if (colNames().includes(inner.toLowerCase()) || /^#[0-9a-fA-F]{6}$/.test(inner)) col = colHex(inner);
  const body = t.split(/([{][^}]*[}]?)/).map(p => {
    if (p[0] !== '{') return esc(p);
    const k = p.replace('{', '').replace('}', '').trim();
    return sp(p.endsWith('}') && valOk(k) ? 'hv' : 'hvb', p);
  }).join('');
  return '<span class="hstr"' + (col ? ' style="border-bottom:2px solid ' + col + '"' : '') + '>' + body + '</span>';
}
function hlLine(L) {
  let o = '', i = 0;
  while (i < L.length) {
    const c = L[i];
    if (c === '#') { o += sp('hc', L.slice(i)); break; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < L.length && L[j] !== c) j++; o += hlStr(L.slice(i, j + 1)); i = j + 1; continue; }
    if (c === '{') {
      let j = L.indexOf('}', i); if (j < 0) j = L.length - 1;
      const t = L.slice(i, j + 1), k = t.slice(1, t.endsWith('}') ? -1 : undefined).trim();
      o += sp(t.endsWith('}') && valOk(k) ? 'hv' : 'hvb', t); i = j + 1; continue;
    }
    if (isD(c)) { let j = i; while (j < L.length && (isD(L[j]) || L[j] === '.')) j++; o += sp('hn', L.slice(i, j)); i = j; continue; }
    if (isW(c)) {
      let j = i; while (j < L.length && isW(L[j])) j++;
      const w = L.slice(i, j), lw = w.toLowerCase();
      const cls = KW.includes(w) ? 'hk' : w === 'hide' ? 'ha' : setNames().includes(lw) ? 'hs' : PY_FN.includes(w) ? 'hf' : (w === 'True' || w === 'False') ? 'hn' : 'hi';
      o += sp(cls, w); i = j; continue;
    }
    o += c === ' ' ? ' ' : sp('ho', c); i++;
  }
  return o;
}
function hlAll(src, errLine) {
  return src.split(NL).map((L, i) => '<div class="hl' + (i + 1 === errLine ? ' herr' : '') + '">' + (hlLine(L) || ' ') + '</div>').join('') + '<div class="hl"> </div><div class="hl"> </div>';
}

// ================================================================ suggestions
const DYN_F = ['name', 'pos', 'gap', 'int', 'best', 'tyre', 'wear', 'laps', 'pits', 'cp', 'points', 'pit', 'dnf', 'fl', 'drs'];
const DYN_W = ['pos1', 'pos2', 'pos3', 'ahead', 'behind'];
const SET_DESC = { color: 'set the colour', colour: 'set the colour', alpha: 'see-through 0-100', opacity: 'see-through 0-100', text: 'change the words', label: 'change the words', label_color: 'button label colour', label_colour: 'button label colour', labelcolor: 'button label colour', box_color: 'box behind text colour', box_colour: 'box behind text colour', boxcolor: 'box behind text colour', box_alpha: 'box see-through 0-100', box_opacity: 'box see-through 0-100', boxalpha: 'box see-through 0-100' };
const KW_DESC = { if: 'start a check', elif: 'another check', else: 'otherwise', and: 'both true', or: 'either true', not: 'flip it', in: 'text contains', pass: 'do nothing' };
const FN_DESC = { abs: 'drop the minus', round: 'round(x, places)', min: 'smallest', max: 'biggest', int: 'whole number', str: 'turn into text', upper: 'CAPITALS', lower: 'lowercase', len: 'length of text' };
const isColSetter = w => /colou?r$/i.test(w);

function where(ta) {
  const pos = ta.selectionStart, before = ta.value.slice(0, pos), line = before.slice(before.lastIndexOf(NL) + 1);
  if (line.trim().startsWith('#')) return null;
  const ob = line.lastIndexOf('{'), cb = line.lastIndexOf('}');
  if (ob > cb) return { kind: 'val', pre: line.slice(ob + 1), pos };
  const dq = (line.split('"').length - 1) % 2 === 1, sq = (line.split("'").length - 1) % 2 === 1;
  if (dq || sq) {
    const s = line.slice(line.lastIndexOf(dq ? '"' : "'") + 1);
    if (/(colou?r|labelcolor|boxcolor)[ ]*=[ ]*["'][^"']*$/i.test(line)) return { kind: 'col', pre: s, pos };
    return null;
  }
  const m = line.match(/[A-Za-z_][A-Za-z_0-9]*$/);
  return { kind: 'word', pre: m ? m[0] : '', pos, start: line.trim() === (m ? m[0] : '') };
}
function rank(items, pre) {
  const p = pre.toLowerCase();
  const a = items.filter(x => x.k.toLowerCase().startsWith(p));
  const b = p ? items.filter(x => !x.k.toLowerCase().startsWith(p) && (x.k + ' ' + (x.d || '')).toLowerCase().includes(p)) : [];
  return a.concat(b);
}
function options(w) {
  if (!w) return [];
  if (w.kind === 'val') {
    const v = demo(), all = [];
    Object.entries(VARS).forEach(([k, d]) => all.push({ k, d: d[0], s: v[k], tag: 'value' }));
    (P.vars || []).forEach(c => c.key && all.push({ k: c.key, d: c.label || 'your value', s: v[c.key], tag: 'yours' }));
    DYN_F.forEach(f => DYN_W.forEach(x => { const k = f + ':' + x; if (isDyn(k)) all.push({ k, d: f + ' of ' + x, s: v[k], tag: 'driver' }); }));
    return rank(all, w.pre).slice(0, 40);
  }
  if (w.kind === 'col') return rank(colNames().map(k => ({ k, d: '', sw: colHex(k), tag: 'colour' })), w.pre);
  if (!w.pre) return [];
  const all = [];
  KW.forEach(k => all.push({ k, d: KW_DESC[k], tag: 'word' }));
  all.push({ k: 'hide', d: 'hide this part', tag: 'do' });
  setNames().forEach(k => all.push({ k, d: SET_DESC[k] || 'setting', tag: 'set' }));
  PY_FN.forEach(k => all.push({ k, d: FN_DESC[k] || 'function', tag: 'fn' }));
  all.push({ k: 'True', d: 'yes', tag: 'word' }, { k: 'False', d: 'no', tag: 'word' });
  return rank(all, w.pre).filter(x => x.k !== w.pre).slice(0, 12);
}

function enhance(card) {
  const ta = card.querySelector('textarea.py'); if (!ta) return;
  const msg = card.querySelector('.pymsg');
  const wrap = h('div', { className: 'pyed' }), pre = h('pre', { className: 'pyhl' });
  ta.replaceWith(wrap); wrap.append(pre, ta);
  card.querySelector('.hint') && (card.querySelector('.hint').textContent = 'Change this part while you drive. Type { for values, start a word for suggestions, Ctrl+Space to see them all. Tab or Enter picks one.');

  const upd = () => {
    const mm = msg && /bad/.test(msg.className) ? msg.textContent.match(/^Line ([0-9]+)/) : null;
    pre.innerHTML = hlAll(ta.value, mm ? +mm[1] : 0);
    pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft;
  };
  ta.addEventListener('scroll', () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; pos(); });

  // ---- popup
  let pop = null, list = [], cur = 0, ctxNow = null;
  const close = () => { if (pop) pop.remove(); pop = null; list = []; };
  const metrics = () => {
    const cs = getComputedStyle(ta), c = document.createElement('canvas').getContext('2d');
    c.font = cs.fontSize + ' ' + cs.fontFamily;
    return { cw: c.measureText('MMMMMMMMMM').width / 10, lh: parseFloat(cs.lineHeight) || 17.4, pad: parseFloat(cs.paddingLeft) || 8 };
  };
  function pos() {
    if (!pop) return;
    const mt = metrics(), before = ta.value.slice(0, ta.selectionStart), lines = before.split(NL), col = lines[lines.length - 1].length;
    let x = mt.pad + 1 + col * mt.cw - ta.scrollLeft - (ctxNow ? ctxNow.pre.length * mt.cw : 0), y = mt.pad + 1 + lines.length * mt.lh - ta.scrollTop + 2;
    x = Math.max(0, Math.min(x, wrap.clientWidth - 240));
    if (y > ta.clientHeight - 20) y = ta.clientHeight - 20;
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function paintPop() {
    if (!list.length) return close();
    if (!pop) { pop = h('div', { className: 'acpop' }); wrap.append(pop); }
    pop.innerHTML = '';
    list.forEach((it, i) => {
      const row = h('div', { className: 'aci' + (i === cur ? ' on' : '') });
      if (it.sw) row.append(h('span', { className: 'csw', style: 'background:' + it.sw }));
      row.append(h('b', {}, ctxNow && ctxNow.kind === 'val' ? '{' + it.k + '}' : it.k));
      const extra = it.s !== undefined && it.s !== '' ? (it.d ? it.d + ' · ' : '') + String(it.s) : (it.d || '');
      row.append(h('small', {}, extra), h('i', {}, it.tag));
      row.addEventListener('mousedown', ev => { ev.preventDefault(); cur = i; pick(); });
      pop.append(row);
    });
    pop.append(h('div', { className: 'acfoot' }, '↑↓ move · Tab/Enter pick · Esc close'));
    const on = pop.querySelector('.aci.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    pos();
  }
  function suggest(force) {
    ctxNow = where(ta);
    if (!ctxNow || (!force && ctxNow.kind === 'word' && ctxNow.pre.length < 1)) return close();
    if (force && ctxNow.kind === 'word' && !ctxNow.pre) { ctxNow.pre = ''; list = []; KW.concat(['hide'], setNames(), PY_FN).forEach(k => list.push({ k, d: KW_DESC[k] || SET_DESC[k] || FN_DESC[k] || 'hide this part', tag: KW.includes(k) ? 'word' : PY_FN.includes(k) ? 'fn' : k === 'hide' ? 'do' : 'set' })); }
    else list = options(ctxNow);
    cur = 0; paintPop();
  }
  function put(text, from, to, back) {
    ta.setRangeText(text, from, to, 'end');
    if (back) ta.selectionStart = ta.selectionEnd = ta.selectionEnd - back;
    ta.oninput();
  }
  function pick() {
    const it = list[cur], w = ctxNow; if (!it || !w) return close();
    const s = w.pos - w.pre.length, next = ta.value[w.pos];
    close();
    if (w.kind === 'val') return put(it.k + '}', s, w.pos + (next === '}' ? 1 : 0));
    if (w.kind === 'col') { const q = next === '"' || next === "'"; put(it.k + (q ? '' : '"'), s, w.pos); if (q) ta.setSelectionRange(ta.selectionEnd + 1, ta.selectionEnd + 1); close(); return; }
    const k = it.k;
    if (it.tag === 'set') { if (isColSetter(k)) { put(k + ' = ""', s, w.pos, 1); return suggest(true); } return put(k + ' = ', s, w.pos); }
    if (it.tag === 'fn') return put(k + '()', s, w.pos, 1);
    if (k === 'else') return put('else:', s, w.pos);
    if (k === 'hide' || k === 'pass' || k === 'True' || k === 'False') return put(k, s, w.pos);
    put(k + ' ', s, w.pos);
  }

  // ---- typing
  const PAIR = { '{': '}', '(': ')', '"': '"', "'": "'" };
  const oldKey = ta.onkeydown;
  ta.onkeydown = ev => {
    if (pop && list.length) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); cur = (cur + 1) % list.length; return paintPop(); }
      if (ev.key === 'ArrowUp') { ev.preventDefault(); cur = (cur - 1 + list.length) % list.length; return paintPop(); }
      if (ev.key === 'Tab' || ev.key === 'Enter') { ev.preventDefault(); return pick(); }
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); return close(); }
    }
    if (ev.key === ' ' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); return suggest(true); }
    const a = ta.selectionStart, b = ta.selectionEnd, next = ta.value[a] || '', prev = ta.value[a - 1] || '';
    if (!ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      if ((ev.key === '}' || ev.key === ')' || ev.key === '"' || ev.key === "'") && a === b && next === ev.key) { ev.preventDefault(); ta.setSelectionRange(a + 1, a + 1); return suggest(); }
      if (PAIR[ev.key] && a === b && (!next || !isW(next))) {
        if ((ev.key === '"' || ev.key === "'") && isW(prev)) return oldKey && oldKey(ev);
        ev.preventDefault(); return put(ev.key + PAIR[ev.key], a, b, 1);
      }
      if (PAIR[ev.key] && a !== b) { ev.preventDefault(); const sel = ta.value.slice(a, b); return put(ev.key + sel + PAIR[ev.key], a, b, 1); }
      if (ev.key === 'Backspace' && a === b && PAIR[prev] && PAIR[prev] === next) { ev.preventDefault(); return put('', a - 1, a + 1); }
    }
    if (oldKey) oldKey(ev);
  };
  const oldIn = ta.oninput;
  let silent = false;
  ta.oninput = () => { if (oldIn) oldIn(); upd(); if (!silent) suggest(); };
  ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ta) close(); }, 120));
  ta.addEventListener('click', () => { if (pop) suggest(); });
  ta.addEventListener('keyup', ev => { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Home' || ev.key === 'End') { if (pop) suggest(); } upd(); });
  const tick = setInterval(() => { if (!document.body.contains(ta)) clearInterval(tick); else if (document.activeElement !== ta) upd(); }, 600);
  upd();
}

const _codeCardP = codeCard;
codeCard = function (m, e) {
  const card = _codeCardP(m, e);
  try { enhance(card); } catch (x) { console.error('code editor polish failed', x); }
  return card;
};

renderAll();
})();
