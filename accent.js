// Accent colour: a big hex box at the top of the left panel that drives the site and every module.
// Plus small type-in hex boxes next to the other accent pickers. Loaded after textbox.js.

function acParse(s) {
  let v = String(s || '').trim();
  if (!v.startsWith('#')) v = '#' + v;
  if (/^#[0-9a-fA-F]{3}$/.test(v)) v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : null;
}

// the website itself follows the accent
function acApplySite() {
  const a = (P && P.theme && P.theme.accent) || THEME_DEF.accent;
  document.documentElement.style.setProperty('--acc', a);
  const box = document.getElementById('acTop');
  if (box) {
    const t = box.querySelector('input[type=text]'), p = box.querySelector('input[type=color]');
    if (t && document.activeElement !== t) { t.value = a.toUpperCase(); t.style.borderColor = ''; }
    if (t) t.style.color = a;
    if (p && document.activeElement !== p) p.value = a;
    const own = P.modules.filter(m => m.accent).length;
    const note = box.querySelector('.acNote');
    if (note) note.textContent = own ? own + (own === 1 ? ' module has' : ' modules have') + ' its own accent and will not follow this (Module settings).' : 'Changes the site and every module.';
  }
}

function acSetAccent(v) {
  P.theme.accent = v;
  acApplySite();
  changed(true);
}

function acTopBox() {
  const t = h('input', { type: 'text', title: 'Type or paste a hex colour', spellcheck: false });
  t.style.cssText = 'flex:1;min-width:0;font:bold 18px Consolas,monospace;letter-spacing:.06em;background:#0b0c0f;padding:6px 8px;text-transform:uppercase';
  const p = h('input', { type: 'color' });
  p.style.cssText = 'width:38px;height:36px;padding:2px;border-radius:8px;cursor:pointer';
  t.addEventListener('input', () => {
    const v = acParse(t.value);
    if (!v) { t.style.borderColor = '#ff6b6b'; return; }
    t.style.borderColor = ''; t.style.color = v; p.value = v;
    P.theme.accent = v; document.documentElement.style.setProperty('--acc', v); changed();
  });
  t.addEventListener('change', () => { t.value = P.theme.accent.toUpperCase(); t.style.borderColor = ''; renderAll(); });
  t.addEventListener('keydown', ev => { if (ev.key === 'Enter') t.blur(); });
  p.addEventListener('input', () => { t.value = p.value.toUpperCase(); t.style.color = p.value; P.theme.accent = p.value; document.documentElement.style.setProperty('--acc', p.value); changed(); });
  p.addEventListener('change', () => renderAll());
  const sw = h('div', { className: 'row', style: 'margin-top:6px;gap:4px;flex-wrap:wrap' },
    ...(typeof PRESETS !== 'undefined' ? PRESETS : []).map(([n, c]) => h('button', { className: 'sw', title: n, style: 'background:' + c + ';width:18px;height:18px', on: { click: () => acSetAccent(c) } })));
  return h('div', { id: 'acTop', style: 'background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:10px 0 4px' },
    h('div', { style: 'font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--dim);margin-bottom:6px' }, 'Accent colour'),
    h('div', { className: 'row', style: 'gap:6px;flex-wrap:nowrap' }, t, p),
    sw,
    h('div', { className: 'hint acNote', style: 'margin-top:4px;font-size:11px' }, ''));
}

(function acMount() {
  const L = document.querySelector('aside.l'); if (!L || document.getElementById('acTop')) return;
  const hint = L.querySelector('.hint'), box = acTopBox();
  if (hint) hint.after(box); else L.prepend(box);
})();

// small hex boxes beside the accent pickers in the right panel
function tbHexBox(pick) {
  const t = h('input', { type: 'text', value: pick.value, placeholder: '#008b8b', title: 'Type or paste a colour code' });
  t.style.width = '80px'; t.style.fontFamily = 'Consolas,monospace'; t.spellcheck = false;
  t.addEventListener('input', () => {
    const v = acParse(t.value);
    if (!v) { t.style.borderColor = '#ff6b6b'; return; }
    t.style.borderColor = ''; pick.value = v; pick.dispatchEvent(new Event('input'));
  });
  t.addEventListener('change', () => { t.value = pick.value; t.style.borderColor = ''; });
  pick.addEventListener('input', () => { if (document.activeElement !== t) t.value = pick.value; });
  return t;
}

const _acSide = renderSide;
renderSide = function () {
  _acSide();
  const S = $('side');
  if (S) S.querySelectorAll('label').forEach(l => {
    const name = (l.childNodes[0] && l.childNodes[0].textContent || '').trim();
    if (name !== 'Accent' && name !== 'Own accent colour') return;
    const pick = l.querySelector('input[type=color]');
    if (!pick || l.querySelector('input[type=text]')) return;
    pick.after(tbHexBox(pick));
    if (name === 'Accent') pick.addEventListener('input', () => acApplySite());
  });
  acApplySite();
};

// keep the site colour right after opening a project file or resetting colours
const _acRenderAll = renderAll;
renderAll = function () { const r = _acRenderAll.apply(this, arguments); acApplySite(); return r; };

renderAll();
