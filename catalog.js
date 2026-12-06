// Design catalogue: "Start from a design" opens a full-screen browser of every template,
// grouped into Presets and the original bb_boat_hud Lua folders.
(function () {
  const css = `
#catOv{position:fixed;inset:0;z-index:1100;background:rgba(5,6,8,.72);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center}
#catOv.open{display:flex}
#catWin{width:min(1100px,94vw);height:min(760px,90vh);background:var(--panel);border:1px solid var(--line);border-radius:14px;display:grid;grid-template-columns:210px 1fr;grid-template-rows:auto 1fr;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#catHead{grid-column:1/3;display:flex;gap:10px;align-items:center;padding:12px 14px;border-bottom:1px solid var(--line)}
#catHead h3{margin:0;font-size:15px;flex:none}#catHead h3 span{color:var(--acc)}
#catQ{flex:1;padding:7px 10px}
#catNav{overflow:auto;padding:10px;border-right:1px solid var(--line);background:var(--bg)}
#catNav div{padding:6px 9px;border-radius:7px;cursor:pointer;display:flex;justify-content:space-between;color:var(--dim)}
#catNav div:hover{color:var(--ink);background:#1c1d23}
#catNav div.on{color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,transparent)}
#catNav div b{font-weight:400;opacity:.6}
#catNav .sep{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#666;padding:10px 9px 4px;cursor:default;background:none!important}
#catBody{overflow:auto;padding:4px 18px 24px;scroll-behavior:smooth}
#catBody h4{margin:18px 0 10px;font-size:13px;color:var(--ink);display:flex;align-items:center;gap:8px;position:sticky;top:0;background:var(--panel);padding:8px 0;z-index:1}
#catBody h4 small{color:var(--dim);font-weight:400}
.catGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.catCard{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:6px;transition:border-color .12s,transform .12s}
.catCard:hover{border-color:var(--acc);transform:translateY(-2px)}
.catThumb{height:64px;border-radius:7px;background:#0b0c0f;display:flex;align-items:center;justify-content:center;font:600 22px Consolas,monospace;color:var(--acc);overflow:hidden;position:relative}
.catThumb pre{position:absolute;inset:0;margin:0;padding:5px 7px;font:9px/1.25 Consolas,monospace;color:#6b6d74;text-align:left;white-space:pre;overflow:hidden}
.catCard .t{font-weight:600}.catCard .s{font-size:11px;color:var(--dim)}
.catCard .tag{align-self:flex-start;font-size:10px;padding:1px 6px;border-radius:5px;border:1px solid var(--line);color:var(--dim)}
.catCard .tag.lua{color:var(--acc);border-color:color-mix(in srgb,var(--acc) 45%,transparent)}
#catEmpty{color:var(--dim);padding:30px;text-align:center;display:none}
`;
  document.head.append(h('style', {}, css));

  let built = false, groups = [];
  const ov = h('div', { id: 'catOv' });
  const q = h('input', { id: 'catQ', placeholder: 'Search designs...', type: 'search' });
  const nav = h('div', { id: 'catNav' });
  const body = h('div', { id: 'catBody' });
  const empty = h('div', { id: 'catEmpty' }, 'No designs match that search.');
  ov.append(h('div', { id: 'catWin' },
    h('div', { id: 'catHead' }, h('h3', {}, 'Start from a ', h('span', {}, 'design')), q,
      h('button', { on: { click: close } }, 'Close')),
    nav, body));
  document.body.append(ov);
  ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('open')) close(); });
  q.addEventListener('input', filter);

  function collect() {
    const presets = [], lua = {};
    Object.entries(TEMPLATES).forEach(([k, v]) => {
      if (k.startsWith('lua:')) {
        const p = k.slice(4).replace(/\.lua$/, ''), i = p.lastIndexOf('/');
        const folder = i < 0 ? '(root)' : p.slice(0, i);
        (lua[folder] = lua[folder] || []).push({ k, name: p.slice(i + 1), folder, lua: true });
      } else presets.push({ k, name: v[0], lua: false });
    });
    groups = [{ id: 'presets', label: 'Presets', items: presets, lua: false }];
    Object.keys(lua).sort().forEach(f => groups.push({ id: 'f_' + f, label: f, items: lua[f], lua: true }));
  }

  function card(it) {
    let m = null; try { m = TEMPLATES[it.k][1](); } catch (e) {}
    const thumb = h('div', { className: 'catThumb' });
    let sub;
    if (it.lua) {
      const src = (m && m.raw) || '';
      thumb.append(h('pre', {}, src.split(/\r?\n/).slice(0, 7).join('\n')));
      sub = src.split(/\r?\n/).length + ' lines of Lua';
    } else {
      thumb.textContent = (it.name || '?').trim().charAt(0).toUpperCase();
      const n = m && m.elements ? m.elements.length : 0;
      sub = n + ' part' + (n === 1 ? '' : 's') + (m && m.w ? ' \u00b7 ' + m.w + '\u00d7' + m.h : '');
    }
    const c = h('div', { className: 'catCard', title: 'Add ' + it.name, on: { click: () => { addModule(tpl(it.k)); close(); if (typeof toast === 'function') toast('Added ' + it.name); } } },
      thumb, h('div', { className: 't' }, it.name), h('div', { className: 's' }, sub),
      h('span', { className: 'tag' + (it.lua ? ' lua' : '') }, it.lua ? 'Original Lua \u00b7 exported as-is' : 'Editable preset'));
    c.dataset.q = (it.name + ' ' + (it.folder || 'preset')).toLowerCase(); c.dataset.k = it.k;
    return c;
  }

  function build() {
    collect();
    nav.innerHTML = ''; body.innerHTML = '';
    let luaSep = false;
    groups.forEach(g => {
      if (g.lua && !luaSep) { nav.append(h('div', { className: 'sep' }, 'Original Lua designs')); luaSep = true; }
      const sec = h('section', { id: 'cat_' + g.id });
      sec.append(h('h4', {}, g.label, h('small', {}, g.items.length + '')), h('div', { className: 'catGrid' }, g.items.map(card)));
      body.append(sec);
      g.sec = sec;
      g.nav = h('div', { on: { click: () => { body.scrollTop = sec.offsetTop - body.offsetTop; } } }, g.label, h('b', {}, g.items.length + ''));
      nav.append(g.nav);
    });
    body.append(empty);
    body.addEventListener('scroll', spy);
    built = true;
  }

  function spy() {
    let on = groups[0];
    groups.forEach(g => { if (g.sec.style.display !== 'none' && g.sec.offsetTop - body.offsetTop - 40 <= body.scrollTop) on = g; });
    groups.forEach(g => g.nav.classList.toggle('on', g === on));
  }

  function filter() {
    const s = q.value.trim().toLowerCase(); let any = false;
    groups.forEach(g => {
      let n = 0;
      g.sec.querySelectorAll('.catCard').forEach(c => { const ok = !s || c.dataset.q.includes(s); c.style.display = ok ? '' : 'none'; if (ok) n++; });
      g.sec.style.display = n ? '' : 'none'; g.nav.style.display = n ? '' : 'none'; if (n) any = true;
    });
    empty.style.display = any ? 'none' : 'block';
    spy();
  }

  function open() { if (!built) build(); ov.classList.add('open'); q.value = ''; filter(); body.scrollTop = 0; spy(); setTimeout(() => q.focus(), 30); }
  function close() { ov.classList.remove('open'); }
  window.openCatalog = open;
})();
