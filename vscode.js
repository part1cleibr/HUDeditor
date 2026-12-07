// VS Code style workbench: title bar, activity bar, docked side bars, bottom panel, status bar.
// Loaded last. Only restyles and rearranges; every existing id and function keeps working.
(function () {
  const CSS = `
:root{--vs-bg:#1f1f1f;--vs-side:#181818;--vs-act:#181818;--vs-title:#181818;--vs-line:#2b2b2b;--vs-hover:#2a2d2e;--vs-sel:#37373d;--vs-ink:#cccccc;--vs-dim:#9d9d9d;--vs-mut:#6e7681;--vs-blue:#0078d4;--vs-focus:#007fd4;--vs-in:#313131;--vs-status:#007acc;--vs-font:-apple-system,BlinkMacSystemFont,"Segoe WPC","Segoe UI",system-ui,Ubuntu,sans-serif;--vs-mono:Consolas,"Cascadia Code","Courier New",monospace;--ink:#cccccc;--dim:#9d9d9d;--muted:#6e7681;--line:#2b2b2b;--card:#252526;--card2:#2d2d30;--panel:#181818}
html body.vsc{font:13px/1.4 var(--vs-font);background:var(--vs-bg);color:var(--vs-ink);display:block}
html body.vsc *{scrollbar-color:#4f4f4f transparent}
html body.vsc ::-webkit-scrollbar-thumb{background:#4f4f4f80;border-radius:0}

/* title bar */
html body.vsc #top{position:fixed;top:0;left:0;right:0;height:35px;padding:0 8px 0 0;gap:8px;background:var(--vs-title);border-bottom:1px solid var(--vs-line);z-index:40}
html body.vsc .brand{width:48px;justify-content:center;flex:none}
html body.vsc .brand .logo{width:20px;height:20px;border-radius:4px;font-size:11px;box-shadow:none;background:var(--vs-blue);color:#fff}
html body.vsc .brand b,html body.vsc .brand i{display:none}
html body.vsc .vsMenu{display:flex;gap:0;flex:none}
html body.vsc .vsMenu span{padding:4px 8px;border-radius:5px;color:var(--vs-ink);font-size:13px;cursor:default}
html body.vsc .vsMenu span:hover{background:#ffffff1a}
html body.vsc .vsCmd{flex:0 1 420px;margin:0 auto;height:24px;display:flex;align-items:center;justify-content:center;gap:6px;background:#2a2a2a;border:1px solid #3c3c3c;border-radius:6px;color:var(--vs-dim);font-size:12px;cursor:pointer;min-width:160px;overflow:hidden;white-space:nowrap}
html body.vsc .vsCmd:hover{background:#313131;border-color:#454545;color:var(--vs-ink)}
html body.vsc .tabs{display:none}
html body.vsc .acts{gap:2px}
html body.vsc .acts .sep{background:var(--vs-line);height:16px}
html body.vsc .acts button{height:24px;padding:0 8px;border-radius:5px;background:transparent;border:1px solid transparent;color:var(--vs-ink);font-size:12px;font-weight:400;box-shadow:none}
html body.vsc .acts button:hover{background:#ffffff1a}
html body.vsc .acts button.ic{width:26px;padding:0}
html body.vsc .acts button.pri{background:var(--vs-blue);color:#fff}
html body.vsc .acts button.pri:hover{background:#026ec1;filter:none}
html body.vsc .acts button.ai{background:transparent}

/* activity bar */
#vsAct{position:fixed;top:35px;left:0;bottom:22px;width:48px;background:var(--vs-act);border-right:1px solid var(--vs-line);display:flex;flex-direction:column;z-index:35}
#vsAct .sp{flex:1}
#vsAct button{width:48px;height:48px;padding:0;border:0;border-radius:0;background:transparent;color:#868686;font-size:20px;position:relative;box-shadow:none;display:grid;place-items:center;transform:none}
#vsAct button:hover{color:#e7e7e7;background:transparent}
#vsAct button.on{color:#e7e7e7}
#vsAct button.on::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--vs-blue)}
#vsAct button svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}

/* side bar title rows */
html body.vsc .vsHead button{background:transparent;border:0;color:var(--vs-ink);width:24px;height:22px;padding:0}
html body.vsc .vsHead button:hover{background:#ffffff1a}
html body.vsc .vsHead{height:35px;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 20px;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--vs-ink);flex:none}

/* left side bar: project drawer docked */
html body.vsc aside.l{top:35px;left:48px;bottom:22px;width:300px;padding:0 0 16px;background:var(--vs-side);border-right:1px solid var(--vs-line);box-shadow:none;transform:translateX(-360px);z-index:30;transition:none}
html body.vsc.drawer aside.l{transform:none}
html body.vsc aside.l>*:not(.vsHead){margin-left:20px;margin-right:14px}
html body.vsc aside.l .drHd{display:none}
html body.vsc #scrim{display:none}
html body.vsc aside.l h2{font-size:11px;letter-spacing:.04em;color:var(--vs-ink);margin:16px 20px 6px;font-weight:700}

/* AI dock docked like a secondary side bar on the left */
html body.vsc #aiDock{top:35px;left:48px;bottom:22px;width:360px;border-radius:0;border:0;border-right:1px solid var(--vs-line);background:var(--vs-side);box-shadow:none;backdrop-filter:none;transition:none;transform:translateX(-420px)}
html body.vsc #aiDock.open{transform:none}
html body.vsc .aiHd{background:transparent;height:35px;padding:0 6px 0 20px}
html body.vsc .aiHd b{font-size:11px;text-transform:uppercase;letter-spacing:.04em;font-weight:400}
html body.vsc .aiMsg{border-radius:6px}
html body.vsc .aiMsg.bot{background:#252526;border-color:var(--vs-line)}
html body.vsc .aiMsg.user{background:#264f78}

/* right side bar: inspector */
html body.vsc aside.r{top:35px;right:0;bottom:22px;width:330px;border-radius:0;border:0;border-left:1px solid var(--vs-line);background:var(--vs-side);box-shadow:none;backdrop-filter:none;padding:0 0 12px;transition:none}
html body.vsc.noInsp aside.r{transform:translateX(340px)}
html body.vsc aside.r>details,html body.vsc aside.r>div:not(.vsHead){margin:0}

/* collapsible sections like VS Code views */
html body.vsc details{background:transparent!important;border:0!important;border-top:1px solid var(--vs-line)!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:0 14px 0 20px!important}
html body.vsc details[open]{padding-bottom:12px!important}
html body.vsc summary{padding:0!important;height:24px;font-size:11px!important;font-weight:700!important;text-transform:uppercase;letter-spacing:.04em!important;color:var(--vs-ink)!important;border:0!important;margin:0 0 0 -16px!important;flex-direction:row-reverse;justify-content:flex-end!important;gap:4px}
html body.vsc details[open]>summary{margin-bottom:6px!important}
html body.vsc summary::after{content:''!important;width:6px!important;height:6px!important;border:0!important;border-right:1.5px solid var(--vs-ink)!important;border-bottom:1.5px solid var(--vs-ink)!important;transform:rotate(-45deg)!important;font-size:0!important;margin:0 4px 0 2px!important}
html body.vsc details[open]>summary::after{transform:rotate(45deg)!important;color:var(--vs-ink)!important}

/* controls */
html body.vsc button{background:#313131;border:1px solid #3c3c3c;border-radius:2px;color:var(--vs-ink);font-weight:400;box-shadow:none}
html body.vsc button:hover{background:#3c3c3c;border-color:#4a4a4a}
html body.vsc button:focus-visible{outline:1px solid var(--vs-focus);outline-offset:-1px;box-shadow:none}
html body.vsc button.pri{background:var(--vs-blue);border-color:transparent;color:#fff;font-weight:400;box-shadow:none}
html body.vsc button.pri:hover{background:#026ec1;filter:none}
html body.vsc button.on{border-color:var(--vs-focus);color:#fff;background:#04395e}
html body.vsc button.sw{border-radius:3px;border:1px solid #0008}
html body.vsc input,html body.vsc select,html body.vsc textarea{background:var(--vs-in);border:1px solid #3c3c3c;border-radius:2px;color:var(--vs-ink)}
html body.vsc input:focus,html body.vsc select:focus,html body.vsc textarea:focus{border-color:var(--vs-focus);box-shadow:none;outline:none}
html body.vsc label{color:var(--vs-ink)}
html body.vsc code{background:#ffffff12;border-radius:3px;font-family:var(--vs-mono)}
html body.vsc .hint{color:var(--vs-dim)}
html body.vsc .els div,html body.vsc .list div{border-radius:0}
html body.vsc .els div:hover{background:var(--vs-hover)}
html body.vsc .els div.on{background:#04395e;outline:1px solid var(--vs-focus)}

/* editor area */
html body.vsc main{position:fixed;top:35px;left:48px;right:330px;bottom:22px;display:flex;flex-direction:column;background:var(--vs-bg)}
html body.vsc.noInsp main{right:0}
html body.vsc.drawer main{left:348px}
html body.vsc.aiOpen main{left:408px}
#vsTabs{height:35px;flex:none;display:flex;background:var(--vs-side);border-bottom:1px solid var(--vs-line);overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
#vsTabs::-webkit-scrollbar{display:none}
html body.vsc #vsTabs #mods.list{display:flex;gap:0;padding:0;overflow:visible}
html body.vsc #vsTabs #mods.list div{flex-direction:row;align-items:center;gap:6px;height:35px;padding:0 14px 0 12px;border-radius:0!important;border:0!important;border-right:1px solid var(--vs-line)!important;background:var(--vs-side);color:#9d9d9d;max-width:220px;box-shadow:none!important;outline:none!important;font-size:13px;white-space:nowrap}
html body.vsc #vsTabs #mods.list div::before{content:'{}';font:600 11px var(--vs-mono);color:#519aba}
html body.vsc #vsTabs #mods.list div small{display:none}
html body.vsc #vsTabs #mods.list div:hover{background:#1f1f1f;color:var(--vs-ink)}
html body.vsc #vsTabs #mods.list div.on{background:var(--vs-bg)!important;color:#fff;box-shadow:inset 0 1px 0 var(--vs-blue)!important;border-bottom:1px solid var(--vs-bg)!important;margin-bottom:-1px}
html body.vsc #vsTabs .tabAdd{flex:none;width:35px;height:35px;border:0;border-radius:0;background:transparent;color:var(--vs-dim);font-size:18px}
html body.vsc #vsTabs .tabAdd:hover{color:#fff;background:#ffffff10}

/* breadcrumb toolbar (was the floating bar) */
html body.vsc #bar{position:static;transform:none;flex:none;height:28px;padding:0 10px;gap:4px;background:var(--vs-bg);border:0;border-bottom:1px solid var(--vs-line);border-radius:0;box-shadow:none;backdrop-filter:none;font-size:12px}
html body.vsc #bar .vsCrumb{color:var(--vs-dim);margin-right:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body.vsc #bar .vsCrumb b{color:var(--vs-ink);font-weight:400}
html body.vsc #bar .tog span{border:0;border-radius:3px;padding:3px 8px;color:var(--vs-dim)}
html body.vsc #bar .tog span:hover{background:#ffffff10}
html body.vsc #bar .tog input:checked+span{background:#ffffff14;color:#fff;box-shadow:inset 0 -1px 0 var(--vs-blue)}
html body.vsc #bar button.sm{height:22px;padding:0 8px;background:transparent;border:0;color:var(--vs-dim);border-radius:3px}
html body.vsc #bar button.sm:hover{background:#ffffff10;color:#fff}
html body.vsc #stage{order:2;padding:24px!important;background:#1e1e1e;background-image:radial-gradient(#ffffff0d 1px,transparent 1px);background-size:16px 16px}
html body.vsc #stage::before{display:none}
html body.vsc #stage canvas{filter:drop-shadow(0 8px 24px #000a);outline:1px solid #ffffff14}
html body.vsc #bar{order:1}

/* bottom panel (Lua output) */
html body.vsc #lua{order:3;height:32vh;background:#181818;color:#ce9178;border-top:1px solid var(--vs-line);font:13px/19px var(--vs-mono);padding:8px 20px;tab-size:2}
html body.vsc .vsPanelHd{order:3;display:none;height:35px;flex:none;align-items:center;gap:22px;padding:0 20px;background:#181818;border-top:1px solid var(--vs-line);font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--vs-dim)}
html body.vsc .vsPanelHd b{color:var(--vs-ink);font-weight:400;border-bottom:1px solid var(--vs-blue);padding:8px 0 6px}
html body.vsc .vsPanelHd .x{margin-left:auto;cursor:pointer;font-size:14px}
html body.vsc.luaOpen .vsPanelHd{display:flex}
html body.vsc.luaOpen #lua{border-top:0}

/* status bar */
#vsStatus{position:fixed;left:0;right:0;bottom:0;height:22px;display:flex;align-items:center;background:var(--vs-status);color:#fff;font-size:12px;z-index:45;user-select:none}
#vsStatus span{padding:0 8px;height:22px;display:flex;align-items:center;gap:4px;cursor:default;white-space:nowrap}
#vsStatus span.c{cursor:pointer}
#vsStatus span.c:hover{background:#ffffff1f}
#vsStatus .rem{background:#16825d;padding:0 10px}
#vsStatus .sp{flex:1}

/* quick pick + overlays */
html body.vsc #pal{background:transparent;backdrop-filter:none;padding-top:40px}
html body.vsc #palWin{width:min(600px,92vw);background:#222222;border:1px solid #454545;border-radius:6px;box-shadow:0 8px 24px #000c}
html body.vsc #palQ{margin:6px;width:calc(100% - 12px);border:1px solid var(--vs-focus);border-radius:2px;padding:5px 8px;font-size:13px;background:var(--vs-in)}
html body.vsc #palL{padding:0 0 6px}
html body.vsc #palL div{border-radius:0;padding:4px 12px}
html body.vsc #palL div.on{background:#04395e;box-shadow:none;outline:1px solid var(--vs-focus);outline-offset:-1px}
html body.vsc .ctxm{background:#1f1f1f;border:1px solid #454545;border-radius:5px}
html body.vsc .ctxm .mi:hover{background:#0078d4;color:#fff}
html body.vsc .uxtoast{bottom:34px;left:auto;right:16px;transform:none;border:1px solid #454545;background:#252526;border-radius:4px;box-shadow:0 4px 16px #0008}
html body.vsc #addFab{width:32px;height:32px;border-radius:4px;font-size:20px;background:var(--vs-blue);color:#fff;left:12px;top:12px}
@media (max-width:1100px){html body.vsc .vsMenu{display:none}}
`;
  const style = h('style', { id: 'vscTheme' }, CSS);
  const keepLast = () => document.head.append(style);
  keepLast(); window.addEventListener('load', keepLast); setTimeout(keepLast, 1500);
  document.body.classList.add('vsc');

  const svg = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = d; return s; };
  const I = {
    files: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    designs: '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',
    ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    code: '<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/>',
    insp: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M14.5 4.5v15"/>',
    exp: '<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M4 19.5h16"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  };

  // only one left side bar at a time, like VS Code
  const _drawer = window.toggleDrawer, _ai = window.toggleAI;
  window.toggleDrawer = on => { on = on === undefined ? !document.body.classList.contains('drawer') : on; if (on && document.body.classList.contains('aiOpen')) _ai(false); _drawer(on); sync(); };
  window.toggleAI = on => { on = on === undefined ? !document.body.classList.contains('aiOpen') : on; if (on) _drawer(false); _ai(on); sync(); };
  const _lua = window.toggleLua;
  window.toggleLua = function () { _lua(); document.body.classList.toggle('luaOpen', $('lua').style.display === 'block'); sync(); };

  const act = (id, icon, title, fn) => { const b = h('button', { title, on: { click: fn } }); b.dataset.k = id; b.append(svg(I[icon])); return b; };
  const bar = h('nav', { id: 'vsAct' },
    act('drawer', 'files', 'Explorer: project, export and settings', () => toggleDrawer()),
    act('pal', 'search', 'Search every action (Ctrl+K)', () => openPalette()),
    act('cat', 'designs', 'Browse designs', () => openCatalog()),
    act('ai', 'ai', 'AI coder (Ctrl+I)', () => toggleAI()),
    act('lua', 'code', 'Toggle Lua panel', () => toggleLua()),
    h('div', { className: 'sp' }),
    act('insp', 'insp', 'Toggle inspector', () => { toggleInspector(); sync(); }),
    act('exp', 'exp', 'Export resource pack', () => downloadPack()),
    act('set', 'gear', 'Settings and shortcuts', () => toggleDrawer(true)));
  document.body.append(bar);

  // title bar: menu words + command center
  const top = $('top');
  const menu = h('div', { className: 'vsMenu' },
    h('span', { on: { click: () => toggleDrawer(true) } }, 'File'),
    h('span', { on: { click: () => openPalette() } }, 'Edit'),
    h('span', { on: { click: () => toggleInspector() } }, 'View'),
    h('span', { on: { click: () => openCatalog() } }, 'Designs'),
    h('span', { on: { click: () => toggleAI(true) } }, 'AI'));
  const cmd = h('div', { className: 'vsCmd', title: 'Search every action (Ctrl+K)', on: { click: () => openPalette() } }, '\u2315  part1cle HUD studio');
  top.querySelector('.brand').after(menu, cmd);

  // editor tabs: move module tabs into the editor group
  const tabs = h('div', { id: 'vsTabs' });
  tabs.append($('mods'), top.querySelector('.tabAdd'));
  const main = document.querySelector('main');
  main.prepend(tabs);
  tabs.addEventListener('wheel', ev => { if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) { tabs.scrollLeft += ev.deltaY; ev.preventDefault(); } }, { passive: false });

  // breadcrumbs + panel header
  const crumb = h('span', { className: 'vsCrumb' });
  $('bar').prepend(crumb);
  const panelHd = h('div', { className: 'vsPanelHd' }, h('b', {}, 'Lua output'), h('span', {}, 'read only'), h('span', { className: 'x', title: 'Close panel', on: { click: () => toggleLua() } }, '\u2715'));
  $('lua').before(panelHd);

  // side bar headers
  $('drawer').prepend(h('div', { className: 'vsHead' }, h('span', {}, 'Explorer: project'), h('button', { className: 'sm ghost', title: 'Close', on: { click: () => toggleDrawer(false) } }, '\u2715')));

  // status bar
  const sMod = h('span', { className: 'c', title: 'Switch module', on: { click: () => openPalette() } });
  const sSel = h('span'), sZoom = h('span', { className: 'c', title: 'Zoom' }), sSave = h('span');
  const status = h('footer', { id: 'vsStatus' },
    h('span', { className: 'rem c', title: 'Project and settings', on: { click: () => toggleDrawer(true) } }, 'HUD'),
    sMod, sSel, h('div', { className: 'sp' }), sSave, sZoom,
    h('span', {}, 'Lua'),
    h('span', { className: 'c', title: 'AI coder', on: { click: () => toggleAI() } }, '\u2726 AI'),
    h('span', { className: 'c', title: 'Export resource pack', on: { click: () => downloadPack() } }, '\u2193 Export'));
  document.body.append(status);
  sZoom.addEventListener('click', () => { const z = $('zoom'); z.value = +z.value >= +z.max ? z.min : +z.value + 1; z.dispatchEvent(new Event('input', { bubbles: true })); z.dispatchEvent(new Event('change', { bubbles: true })); });

  let lastP = '';
  function sync() {
    const b = document.body.classList;
    bar.querySelectorAll('button').forEach(x => {
      const k = x.dataset.k;
      x.classList.toggle('on', (k === 'drawer' && b.contains('drawer')) || (k === 'ai' && b.contains('aiOpen')) || (k === 'lua' && b.contains('luaOpen')) || (k === 'insp' && !b.contains('noInsp')));
    });
    let m; try { m = M(); } catch (e) { }
    const name = m ? m.name : 'No module';
    crumb.innerHTML = '';
    crumb.append('modules \u203a ', h('b', {}, name + '.lua'));
    sMod.textContent = '\u25a3 ' + name + '  (' + (cur + 1) + '/' + P.modules.length + ')';
    const e = m && sel >= 0 ? m.elements[sel] : null;
    sSel.textContent = e ? (e.type + '  x ' + Math.round(e.x) + ', y ' + Math.round(e.y)) : (m ? m.elements.length + ' parts' : '');
    sZoom.textContent = 'Zoom ' + $('zoom').value + 'x';
    const s = JSON.stringify(P).length;
    if (s && lastP && s !== lastP) { sSave.textContent = '\u2713 Saved'; clearTimeout(sync.t); sync.t = setTimeout(() => sSave.textContent = '', 1600); }
    lastP = s;
  }
  window.vscSync = sync;
  sync(); setInterval(sync, 400);
  if (localStorage.getItem('pbh-vsc-drawer')) toggleDrawer(true);
})();

// tab close buttons
;(function () {
  const st = document.createElement('style');
  st.textContent = 'html body.vsc #mods>div{position:relative;padding-right:28px!important}html body.vsc #mods>div .vsX{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:18px;height:18px;display:flex;align-items:center;justify-content:center;border-radius:4px;font-size:13px;line-height:1;color:var(--vs-dim,#9d9d9d);opacity:0;cursor:pointer}html body.vsc #mods>div:hover .vsX,html body.vsc #mods>div.on .vsX{opacity:1}html body.vsc #mods>div .vsX:hover{background:rgba(255,255,255,.12);color:#fff}html body.vsc .vsHead button{background:transparent!important;border:0!important;color:var(--vs-dim,#9d9d9d)!important}html body.vsc .vsHead button:hover{background:rgba(255,255,255,.1)!important;color:#fff!important}';
  document.head.append(st);
  function addX() {
    const L = document.getElementById('mods'); if (!L) return;
    [...L.children].forEach((d, i) => {
      if (d.querySelector('.vsX')) return;
      const x = document.createElement('span'); x.className = 'vsX'; x.textContent = '\u2715'; x.title = 'Close (delete module)';
      x.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); cur = i; sel = -1; delModule(); });
      x.addEventListener('mousedown', ev => ev.stopPropagation());
      d.append(x);
      d.addEventListener('auxclick', ev => { if (ev.button === 1) { ev.preventDefault(); cur = i; sel = -1; delModule(); } });
    });
  }
  const go = () => { const L = document.getElementById('mods'); if (!L) return setTimeout(go, 200); new MutationObserver(addX).observe(L, { childList: true }); addX(); };
  go();
})();
