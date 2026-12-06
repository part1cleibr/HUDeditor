// Studio layout helpers: drawer, inspector toggle, Ctrl+K command palette.
(function () {
  window.toggleDrawer = on => document.body.classList.toggle('drawer', on);
  window.toggleInspector = on => { document.body.classList.toggle('noInsp', on === undefined ? undefined : !on); try { localStorage.setItem('pbh-noinsp', document.body.classList.contains('noInsp') ? '1' : ''); } catch (e) { } };
  if (localStorage.getItem('pbh-noinsp')) document.body.classList.add('noInsp');

  // keep the selected module tab visible
  const _rl = renderList;
  renderList = function () { _rl(); const on = document.querySelector('#mods .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  // horizontal wheel scroll on tabs
  $('mods').addEventListener('wheel', ev => { if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) { $('mods').scrollLeft += ev.deltaY; ev.preventDefault(); } }, { passive: false });

  // ------------------------------------------------------------ command palette
  let pal, q, list, items = [], idx = 0;
  function actions() {
    const a = [
      ['Ask the AI coder', 'AI', () => toggleAI(true)],
      ['Browse designs', 'Designs', () => openCatalog()],
      ['New blank module', 'Module', () => addModule(blank())],
      ['Duplicate module', 'Module', () => dupModule()],
      ['Delete module', 'Module', () => delModule()],
      ['Export resource pack', 'Export', () => downloadPack()],
      ['Download this module as .lua', 'Export', () => downloadLua()],
      ['Save project file', 'Project', () => saveProject()],
      ['Open project file', 'Project', () => $('imp').click()],
      ['Show / hide Lua', 'View', () => toggleLua()],
      ['Show / hide inspector', 'View', () => toggleInspector()],
      ['Project and settings', 'View', () => toggleDrawer(true)],
      ['Undo', 'Edit', () => undo()], ['Redo', 'Edit', () => redo()]
    ];
    if (M()) {
      a.push(['Add text', 'Add part', () => addEl(T(PAD, 4, 'Text'))], ['Add bar', 'Add part', () => addEl(B(PAD, 4, 40, 3, 'speed', 150))], ['Add box', 'Add part', () => addEl(BOX(PAD, 4, 20, 10))],
        ['Add button', 'Add part', () => addEl(BTN(PAD, 4, 16, 15, 'W'))]);
      if (window.IMGP) a.push(['Add image / texture', 'Add part', () => addEl(IMGP(PAD, 4, 16, 16, ''))]);
      if (window.DIALP) a.push(['Add dial', 'Add part', () => addEl(DIALP(PAD, 2, 56, 56))]);
    }
    P.modules.forEach((m, i) => a.push(['Go to ' + m.name, 'Module', () => { cur = i; sel = -1; renderAll(); }]));
    Object.entries(TEMPLATES).forEach(([k, v]) => a.push(['Add design: ' + v[0], k.startsWith('lua:') ? 'Lua design' : 'Design', () => addModule(tpl(k))]));
    return a;
  }
  function fill() {
    const s = q.value.toLowerCase().trim();
    items = actions().filter(x => !s || s.split(/\s+/).every(w => (x[0] + ' ' + x[1]).toLowerCase().includes(w))).slice(0, 60);
    idx = Math.min(idx, Math.max(0, items.length - 1));
    list.innerHTML = '';
    items.forEach((x, i) => list.append(h('div', { className: i === idx ? 'on' : '', on: { click: () => run(i), mousemove: () => { if (idx !== i) { idx = i; mark(); } } } }, x[0], h('small', {}, x[1]))));
    if (!items.length) list.append(h('div', {}, 'Nothing found. Press Enter to ask the AI coder.'));
  }
  function mark() { [...list.children].forEach((d, i) => d.classList.toggle('on', i === idx)); const on = list.children[idx]; on && on.scrollIntoView({ block: 'nearest' }); }
  function close() { pal.classList.remove('open'); }
  function run(i) { const x = items[i]; close(); if (x) x[2](); else if (q.value.trim()) aiSend(q.value.trim()); }
  window.openPalette = function () {
    if (!pal) {
      q = h('input', { id: 'palQ', placeholder: 'Type an action, a design, or ask the AI...' });
      list = h('div', { id: 'palL' });
      pal = h('div', { id: 'pal' }, h('div', { id: 'palWin' }, q, list));
      document.body.append(pal);
      pal.addEventListener('mousedown', ev => { if (ev.target === pal) close(); });
      q.addEventListener('input', () => { idx = 0; fill(); });
      q.addEventListener('keydown', ev => {
        ev.stopPropagation();
        if (ev.key === 'ArrowDown') { idx = Math.min(items.length - 1, idx + 1); mark(); ev.preventDefault(); }
        else if (ev.key === 'ArrowUp') { idx = Math.max(0, idx - 1); mark(); ev.preventDefault(); }
        else if (ev.key === 'Enter') { ev.preventDefault(); run(idx); }
        else if (ev.key === 'Escape') close();
      });
    }
    q.value = ''; idx = 0; fill(); pal.classList.add('open'); setTimeout(() => q.focus(), 20);
  };
  document.addEventListener('keydown', ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); openPalette(); }
    if (ev.key === 'Escape') toggleDrawer(false);
  });
})();
