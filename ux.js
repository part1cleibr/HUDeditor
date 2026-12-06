// Friendlier editor: + add button, right-click menus, inline text editing, toasts, shortcuts. Loaded last.

document.head.append(h('style', {}, `
#stage{position:relative}
.ctxm{position:fixed;z-index:1000;min-width:220px;max-width:290px;background:#1c1d23;border:1px solid #2a2c33;border-radius:10px;padding:5px;box-shadow:0 10px 30px rgba(0,0,0,.55);font-size:13px;user-select:none}
.ctxm .hd{padding:6px 8px 4px;font-weight:600}
.ctxm .hd small{display:block;color:var(--dim);font-weight:400;font-size:11px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ctxm .mi{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;cursor:pointer}
.ctxm .mi:hover{background:#2a2c33}
.ctxm .mi .ic{width:16px;text-align:center;color:var(--acc);flex:none}
.ctxm .mi .k{margin-left:auto;color:var(--dim);font-size:11px;padding-left:10px}
.ctxm .mi small{display:block;color:var(--dim);font-size:11px}
.ctxm .mi.bad{color:#ff6b6b}
.ctxm .mi.bad .ic{color:#ff6b6b}
.ctxm .sep{height:1px;background:#2a2c33;margin:4px 2px}
.ctxm .lab{padding:4px 8px 0;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:var(--dim)}
.ctxm .sws{display:flex;flex-wrap:wrap;gap:4px;padding:4px 8px}
.ctxm .sws button{width:18px;height:18px;border-radius:5px;padding:0;border:2px solid #0008}
.ctxm .sws button.on{outline:2px solid #fff}
.ctxm .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px 8px}
.ctxm .grid button{padding:3px 0;font-size:11px}
.ctxm .info{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:4px 6px;align-items:center;padding:2px 8px 6px;font-size:11px;color:var(--dim)}
.ctxm .info input{width:100%;box-sizing:border-box;padding:2px 4px;font-size:12px}
.ctxm .scr{max-height:280px;overflow:auto}
.ctxm input[type=text]{width:100%;box-sizing:border-box}
#addFab{position:absolute;left:14px;top:14px;z-index:20;width:46px;height:46px;border-radius:50%;background:var(--acc);color:#111;font-size:28px;font-weight:700;line-height:1;border:none;box-shadow:0 4px 14px rgba(0,0,0,.45);padding:0;transition:transform .12s}
#addFab:hover{transform:scale(1.08)}
.uxtip{position:absolute;left:70px;top:22px;z-index:20;color:#fff;opacity:.75;font-size:12px;line-height:1.5;pointer-events:none;text-shadow:0 1px 2px #000}
.uxtoast{position:fixed;left:50%;bottom:70px;transform:translateX(-50%);background:#1c1d23;border:1px solid var(--acc);color:var(--ink);padding:8px 14px;border-radius:8px;z-index:1001;font-size:13px;transition:opacity .3s;pointer-events:none}
.inlEd{position:fixed;z-index:999;font:14px Consolas,monospace;background:#0b0c0f;color:#fff;border:2px solid var(--acc);border-radius:6px;padding:4px 6px}
`));

// ---------------------------------------------------------------- basics
let UXM = null, uxToastT = 0;
function uxClose() { if (UXM) { UXM.remove(); UXM = null; } }
function uxMenu(x, y, kids) {
  uxClose();
  const d = h('div', { className: 'ctxm' }, ...kids);
  d.addEventListener('contextmenu', ev => ev.preventDefault());
  d.addEventListener('mousedown', ev => ev.stopPropagation());
  document.body.append(d);
  const r = d.getBoundingClientRect();
  d.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px';
  d.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 6)) + 'px';
  UXM = d; return d;
}
window.addEventListener('mousedown', ev => { if (UXM && !UXM.contains(ev.target)) uxClose(); }, true);
window.addEventListener('resize', uxClose);
window.addEventListener('blur', uxClose);
function uxToast(msg) {
  let t = document.querySelector('.uxtoast');
  if (!t) { t = h('div', { className: 'uxtoast' }); document.body.append(t); }
  t.textContent = msg; t.style.opacity = '1';
  clearTimeout(uxToastT); uxToastT = setTimeout(() => { t.style.opacity = '0'; }, 1800);
}
function mi(icon, label, fn, key, cls, sub) {
  return h('div', { className: 'mi ' + (cls || ''), on: { click: () => { uxClose(); fn(); } } },
    h('span', { className: 'ic' }, icon), h('span', {}, label, sub ? h('small', {}, sub) : null), key ? h('span', { className: 'k' }, key) : null);
}
const sep = () => h('div', { className: 'sep' });
const lab = t => h('div', { className: 'lab' }, t);
const gbtn = (t, on, fn) => h('button', { className: on ? 'on' : '', on: { click: fn } }, t);

// ---------------------------------------------------------------- adding parts
const UX_KINDS = [
  ['T', 'Text', 'Words or a live value', () => T(0, 0, 'Text')],
  ['\u25a3', 'Text with box', 'Box grows with the text', () => T(0, 0, 'Text', { bg: true, align: 'center' })],
  ['\u25a1', 'Box', 'Panel, strip or shape', () => BOX(0, 0, 30, 14)],
  ['\u25c9', 'Button', 'Box + label, can light up on keys', () => BTN(0, 0, 40, 14, 'Button')],
  ['\u25ac', 'Bar', 'Fills up with speed etc', () => B(0, 0, Math.max(4, M().w - PAD * 2), 3, 'speed', 150)]
];
function uxPlace(e, at) {
  const m = M(); if (!m) return;
  if (at) { e.x = Math.round(at.mx); e.y = Math.round(at.my); addEl(e); }
  else {
    addEl(e);
    const n = M().elements[sel], b = box(n, demo());
    n.x += Math.round(m.w / 2 - (b.x + b.w / 2)); n.y += Math.round(m.h / 2 - (b.y + b.h / 2));
    changed(true);
  }
  uxToast('Added ' + TYPE_NAME[e.type].toLowerCase() + '. Drag it, or right-click it for options');
}
function uxAddMenu(cx, cy, at) {
  if (!M()) { uxToast('Make a module first (left side)'); return; }
  uxMenu(cx, cy, [h('div', { className: 'hd' }, at ? 'Add a part here' : 'Add a part', h('small', {}, at ? 'Drops where you clicked' : 'Drops in the middle of the module')),
    ...UX_KINDS.map(([ic, n, sub, f]) => mi(ic, n, () => uxPlace(f(), at), null, '', sub)),
    sep(), mi('{ }', 'Live value...', () => uxValueMenu(cx, cy, at), null, '', 'Speed, position, lap timer, gaps...'),
    clip ? mi('\u2398', 'Paste', () => uxPaste(at), 'Ctrl+V') : null]);
}
function uxValueMenu(cx, cy, at) {
  const list = h('div', { className: 'scr' });
  const q = h('input', { type: 'text', placeholder: 'Search values (speed, gap, lap...)' });
  const all = () => Object.entries(VALUES).filter(([k, v]) => { const s = q.value.toLowerCase().trim(); return !s || k.toLowerCase().includes(s) || String(v[0]).toLowerCase().includes(s); });
  const fillL = () => {
    list.innerHTML = '';
    const r = all().slice(0, 120);
    if (!r.length) list.append(h('div', { className: 'hint', style: 'padding:6px 8px' }, 'Nothing matches.'));
    r.forEach(([k, v]) => list.append(mi('{ }', '{' + k + '}', () => uxPlace(T(0, 0, '{' + k + '}'), at), null, '', String(v[0]))));
  };
  q.addEventListener('input', fillL);
  q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const f = all()[0]; if (f) { uxClose(); uxPlace(T(0, 0, '{' + f[0] + '}'), at); } } if (ev.key === 'Escape') uxClose(); });
  fillL();
  uxMenu(cx, cy, [h('div', { className: 'hd' }, 'Add a live value', h('small', {}, 'Click one to add it as text')), h('div', { style: 'padding:2px 8px 6px' }, q), list]);
  setTimeout(() => q.focus(), 0);
}
function uxPaste(at) {
  if (!clip) return;
  const d = JSON.parse(clip);
  if (at) { d.x = Math.round(at.mx); d.y = Math.round(at.my); } else { d.x += 2; d.y += 2; }
  addEl(d); uxToast('Pasted');
}

// ---------------------------------------------------------------- part actions
function uxLayer(to) {
  const a = M().elements; if (sel < 0) return;
  const [x] = a.splice(sel, 1);
  if (to === 'front') a.push(x); else a.unshift(x);
  sel = to === 'front' ? a.length - 1 : 0; changed(true);
}
function uxCentre(e, across) {
  const m = M(), b = box(e, demo());
  if (across) e.x += Math.round(m.w / 2 - (b.x + b.w / 2)); else e.y += Math.round(m.h / 2 - (b.y + b.h / 2));
  changed(true);
}
function uxDelete() { if (sel < 0) return; delEl(); uxToast('Deleted. Ctrl+Z to bring it back'); }
function uxOpenPanel(key) {
  OPEN[key] = true; renderSide();
  const S = $('side'), d = [...S.querySelectorAll('details')].find(x => x.open && (key === 'module' ? x.querySelector('summary').textContent.startsWith('Module') : x.querySelector('#f_text') || x.querySelector('summary').textContent.startsWith('Selected') || x.querySelector('summary').textContent.includes('part')));
  if (d) { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); d.style.outline = '2px solid var(--acc)'; setTimeout(() => { d.style.outline = ''; }, 900); }
}
const UX_SW = () => [['accent', 'Accent'], ['ink', 'Text'], ['dim', 'Dim text'], ['muted', 'Muted text']].map(([c, n]) => [c, n]).concat(PRESETS.map(([n, c]) => [c, n]), [['#111111', 'Black']]);

function uxPartMenu(i, cx, cy) {
  const m = M(), e = m.elements[i]; if (!e) return;
  if (sel !== i) { sel = i; renderSide(); }
  const isT = e.type === 'text', isB = e.type === 'button', reopen = () => uxPartMenu(i, cx, cy);
  const kids = [h('div', { className: 'hd' }, TYPE_NAME[e.type] + (e.locked ? '  (locked)' : '') + (e.hidden ? '  (hidden)' : ''), h('small', {}, elLabel(e)))];

  if (isT || isB) {
    const k = isT ? 'text' : 'label', ti = h('input', { type: 'text', value: e[k] || '', placeholder: isT ? 'Text, e.g. P{pos}  {kmh} km/h' : 'Label' });
    ti.addEventListener('input', () => { e[k] = ti.value; changed(); });
    ti.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === 'Escape') { uxClose(); changed(true); } });
    kids.push(lab(isT ? 'Text' : 'Label'), h('div', { style: 'padding:2px 8px 4px' }, ti));
  }
  const ni = (l, k, step) => {
    const n = h('input', { type: 'number' }); n.step = step || 1; n.value = e[k];
    n.addEventListener('input', () => { e[k] = parseFloat(n.value) || 0; changed(); });
    n.addEventListener('change', () => changed(true));
    return [h('span', {}, l), n];
  };
  kids.push(lab('Position and size'), h('div', { className: 'info' }, ...ni('X', 'x'), ...ni('Y', 'y'), ...(isT ? ni('Size', 'scale', 0.25) : ni('W', 'w').concat(ni('H', 'h')))));

  kids.push(lab(isB ? 'Button colour' : 'Colour'), h('div', { className: 'sws' }, ...UX_SW().map(([c, n]) =>
    h('button', { title: n, className: e.color === c ? 'on' : '', style: 'background:' + hex6(c, m), on: { click: () => { e.color = c; changed(true); reopen(); } } }))));
  if (e.type === 'box' || isB) kids.push(lab('See-through'), h('div', { className: 'grid' }, ...[15, 40, 70, 100].map(a => gbtn(a + '%', +e.alpha === a, () => { e.alpha = a; changed(true); reopen(); }))));
  if (isT) {
    kids.push(lab('Size'), h('div', { className: 'grid' }, ...[['S', 1], ['M', 1.5], ['L', 2], ['XL', 3]].map(([t, s]) => gbtn(t, +e.scale === s, () => { e.scale = s; changed(true); reopen(); }))));
    kids.push(lab('Style'), h('div', { className: 'grid' },
      gbtn('Left', e.align === 'left', () => { e.align = 'left'; changed(true); reopen(); }),
      gbtn('Centre', e.align === 'center', () => { e.align = 'center'; changed(true); reopen(); }),
      gbtn('Right', e.align === 'right', () => { e.align = 'right'; changed(true); reopen(); }),
      gbtn('Bold', !!e.bold, () => { e.bold = !e.bold; changed(true); reopen(); }),
      gbtn('Shadow', !!e.shadow, () => { e.shadow = !e.shadow; changed(true); reopen(); }),
      gbtn('Box', !!e.bg, () => { e.bg = !e.bg; if (typeof tbDefaults === 'function') tbDefaults(e); changed(true); reopen(); })));
  }
  kids.push(sep(),
    mi('\u270e', 'All settings', () => uxOpenPanel('part'), null, '', 'Opens this part in the right panel'),
    mi('\u29c9', 'Duplicate', () => { dupEl(); uxToast('Duplicated'); }, 'Ctrl+D'),
    mi('\u2750', 'Copy', () => { clip = JSON.stringify(e); uxToast('Copied'); }, 'Ctrl+C'),
    clip ? mi('\u2398', 'Paste', () => uxPaste(null), 'Ctrl+V') : null,
    sep(),
    mi('\u2194', 'Centre across', () => uxCentre(e, true)),
    mi('\u2195', 'Centre down', () => uxCentre(e, false)),
    mi('\u25b2', 'Bring forward', () => moveEl(1), ']'),
    mi('\u25bc', 'Send backward', () => moveEl(-1), '['),
    mi('\u23eb', 'To the front', () => uxLayer('front')),
    mi('\u23ec', 'To the back', () => uxLayer('back')),
    sep(),
    mi(e.locked ? '\u{1f513}' : '\u{1f512}', e.locked ? 'Unlock' : 'Lock in place', () => { e.locked = !e.locked; changed(true); }, 'L'),
    mi('\u{1f441}', e.hidden ? 'Show' : 'Hide', () => { e.hidden = !e.hidden; changed(true); }, 'H'),
    mi('\u2715', 'Delete', uxDelete, 'Del', 'bad'));
  uxMenu(cx, cy, kids);
}

function uxFit() {
  const m = M(), v = demo(); let W = 0, H = 0;
  m.elements.forEach(e => { if (e.hidden) return; const b = box(e, v); W = Math.max(W, b.x + b.w); H = Math.max(H, b.y + b.h); });
  if (!W) return;
  m.w = Math.ceil(W + PAD); m.h = Math.ceil(H + 3); changed(true); uxToast('Module resized to fit its parts');
}
function uxBlankMenu(cx, cy, p) {
  const m = M(), inside = p.mx >= 0 && p.my >= 0 && p.mx <= m.w && p.my <= m.h, at = inside ? p : null;
  uxMenu(cx, cy, [h('div', { className: 'hd' }, m.name, h('small', {}, Math.round(m.w) + ' x ' + Math.round(m.h) + '  \u2022  ' + m.elements.length + ' parts')),
    lab(at ? 'Add here' : 'Add'),
    ...UX_KINDS.map(([ic, n, sub, f]) => mi(ic, n, () => uxPlace(f(), at))),
    mi('{ }', 'Live value...', () => uxValueMenu(cx, cy, at)),
    clip ? mi('\u2398', 'Paste here', () => uxPaste(at), 'Ctrl+V') : null,
    sep(),
    mi('\u2922', 'Fit size to parts', uxFit),
    mi('\u2699', 'Module settings', () => uxOpenPanel('module')),
    mi('\u21b6', 'Undo', undo, 'Ctrl+Z'),
    mi('\u21b7', 'Redo', redo, 'Ctrl+Y'),
    sep(),
    mi('?', 'Keyboard shortcuts', uxKeys, '?')]);
}
function uxKeys() {
  const rows = [['Right-click', 'Options for a part / add here'], ['Double-click', 'Edit text right on the HUD'], ['+', 'Add a part'], ['Arrows', 'Nudge 1 px (Shift = 5)'], ['Ctrl+C / V', 'Copy / paste'], ['Ctrl+D', 'Duplicate'], ['Del', 'Delete'], ['[ / ]', 'Send back / bring forward'], ['L', 'Lock / unlock'], ['H', 'Hide / show'], ['Ctrl+Z / Y', 'Undo / redo'], ['Esc', 'Deselect / close menu']];
  uxMenu(innerWidth / 2 - 150, innerHeight / 2 - 200, [h('div', { className: 'hd' }, 'Keyboard shortcuts'),
    ...rows.map(([k, d]) => h('div', { className: 'mi', style: 'cursor:default' }, h('span', {}, d), h('span', { className: 'k' }, k)))]);
}

// ---------------------------------------------------------------- hooks on the canvas
// right button should never drag
cv.addEventListener('mousedown', ev => { if (ev.button !== 0) ev.stopImmediatePropagation(); }, true);
cv.addEventListener('contextmenu', ev => {
  ev.preventDefault(); const m = M(); if (!m) return;
  const p = pos(ev), hit = hitTest(p, demo());
  if (hit >= 0) uxPartMenu(hit, ev.clientX, ev.clientY); else uxBlankMenu(ev.clientX, ev.clientY, p);
});
cv.addEventListener('dblclick', ev => {
  const m = M(); if (!m) return;
  const p = pos(ev), i = hitTest(p, demo());
  if (i < 0) { uxAddMenu(ev.clientX, ev.clientY, p.mx >= 0 && p.my >= 0 && p.mx <= m.w && p.my <= m.h ? p : null); return; }
  const e = m.elements[i], k = e.type === 'text' ? 'text' : e.type === 'button' ? 'label' : null;
  if (!k) { uxPartMenu(i, ev.clientX, ev.clientY); return; }
  if (sel !== i) { sel = i; renderSide(); }
  const b = box(e, demo()), r = cv.getBoundingClientRect();
  const inp = h('input', { type: 'text', className: 'inlEd', value: e[k] || '' });
  inp.style.left = (r.left + OX + b.x * Z - 4) + 'px'; inp.style.top = (r.top + OY + b.y * Z - 6) + 'px';
  inp.style.width = Math.max(160, b.w * Z + 40) + 'px';
  document.body.append(inp);
  setTimeout(() => { inp.focus(); inp.select(); }, 0);
  const done = () => { if (!inp.isConnected) return; inp.remove(); changed(true); };
  inp.addEventListener('input', () => { e[k] = inp.value; changed(); });
  inp.addEventListener('keydown', ev2 => { if (ev2.key === 'Enter' || ev2.key === 'Escape') done(); });
  inp.addEventListener('blur', done);
});

// the + button and a hint on the stage
(function uxMount() {
  const st = $('stage'); if (!st || $('addFab')) return;
  const fab = h('button', { id: 'addFab', title: 'Add a part (+)' }, '+');
  fab.addEventListener('click', ev => { ev.stopPropagation(); const r = fab.getBoundingClientRect(); uxAddMenu(r.left, r.bottom + 8, null); });
  st.append(fab, h('div', { className: 'uxtip' }, 'Add a part', h('br'), 'Right-click anything for options \u2022 double-click text to edit'));
})();

// right-click rows in the Parts list too
const _uxSide = renderSide;
renderSide = function () {
  _uxSide();
  const S = $('side'), list = S && S.querySelector('.els');
  if (list) [...list.children].forEach((row, i) => row.addEventListener('contextmenu', ev => { ev.preventDefault(); uxPartMenu(i, ev.clientX, ev.clientY); }));
};

// extra keys
window.addEventListener('keydown', ev => {
  if (UXM && ev.key === 'Escape') { uxClose(); ev.stopImmediatePropagation(); return; }
  const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
  if (typing || ev.ctrlKey || ev.metaKey || ev.altKey || !M()) return;
  if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); const r = $('addFab').getBoundingClientRect(); uxAddMenu(r.left, r.bottom + 8, null); return; }
  if (ev.key === '?') { ev.preventDefault(); uxKeys(); return; }
  const e = M().elements[sel]; if (!e) return;
  const k = ev.key.toLowerCase();
  if (k === 'l') { e.locked = !e.locked; changed(true); uxToast(e.locked ? 'Locked' : 'Unlocked'); }
  else if (k === 'h') { e.hidden = !e.hidden; changed(true); uxToast(e.hidden ? 'Hidden' : 'Showing'); }
  else if (ev.key === ']') moveEl(1);
  else if (ev.key === '[') moveEl(-1);
}, true);

renderAll();
