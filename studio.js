// Studio layout: modules + layers on the left, canvas in the middle, inspector on the right, better right-click menus.
(function () {
  const css = `
body.st{--panel:#2c2c2c;--line:#383838;--ink:#e6e6e6;--dim:#8a8a8a;--st:var(--acc,#7c5cff);--st2:color-mix(in srgb,var(--acc,#7c5cff) 30%,#2c2c2c);--st3:color-mix(in srgb,var(--acc,#7c5cff) 16%,#2c2c2c);--on:#fff;--font:Inter,'Segoe UI',system-ui,-apple-system,sans-serif;--mono:Consolas,'Cascadia Code',Menlo,monospace;background:#1e1e1e!important;color:var(--ink);overflow:hidden}
body.st #top{position:fixed!important;left:0;right:0;top:0;height:48px!important;display:flex!important;align-items:center;gap:12px;padding:0 12px!important;margin:0!important;background:#2c2c2c!important;border:0!important;border-bottom:1px solid #383838!important;border-radius:0!important;box-shadow:none!important;z-index:60}
body.st #top .tabs{display:none!important}
body.st .brand .logo{width:26px;height:26px;border-radius:7px;background:linear-gradient(135deg,var(--st),color-mix(in srgb,var(--st) 45%,#22d3ee));color:transparent!important;display:inline-block;font-size:0}
body.st .brand{display:flex;align-items:center;gap:8px}.st .brand b{font-weight:600}.st .brand i{font-style:normal;color:var(--dim)}
body.st #stTools{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:2px;background:#383838;padding:3px;border-radius:9px}
body.st #stTools button{width:34px;height:30px;padding:0;border:0;border-radius:6px;background:transparent;color:#ddd;font-size:15px;display:flex;align-items:center;justify-content:center}
body.st #stTools button:hover{background:#4a4a4a}body.st #stTools button.on{background:var(--st);color:var(--on)}
body.st #stTools .sp{width:1px;background:#4a4a4a;margin:5px 3px}
body.st #top .acts{margin-left:auto;display:flex;gap:6px;align-items:center}
body.st #top .acts button{background:#383838;border:0;border-radius:7px;color:#e6e6e6;padding:6px 11px;font-size:12.5px;box-shadow:none}
body.st #top .acts button:hover{background:#454545}
body.st #top .acts button.pri{background:var(--st);color:var(--on);font-weight:600}body.st #top .acts button.pri:hover{filter:brightness(1.12)}
body.st #top .acts button.ai{background:var(--st3);color:#fff}body.st.aiOpen #top .acts button.ai{background:var(--st);color:var(--on)}
body.st #top .acts .sep{width:1px;height:20px;background:#444}
#stLeft{position:fixed;left:0;top:48px;bottom:0;width:250px;background:#2c2c2c;border-right:1px solid #383838;z-index:30;display:flex;flex-direction:column;overflow:hidden;font-size:13px}
#stLeft .h{font-size:11px;font-weight:600;color:var(--dim);padding:12px 14px 6px;letter-spacing:.05em;display:flex;align-items:center}
#stLeft .h button{margin-left:auto;background:transparent;border:0;color:var(--dim);font-size:16px;padding:0 4px;border-radius:4px;cursor:pointer}#stLeft .h button:hover{background:#3a3a3a;color:#fff}
#stLeft #mods{display:block!important;overflow:auto;max-height:38%;padding:0 6px}
#stLeft #mods>div{position:relative;display:flex!important;align-items:center;gap:8px;padding:6px 28px 6px 10px!important;margin:0!important;border:0!important;border-radius:6px!important;background:transparent!important;color:#ddd;cursor:pointer;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stLeft #mods>div:before{content:'\\25A6';opacity:.55;font-size:12px}
#stLeft #mods>div small{display:none}
#stLeft #mods>div:hover{background:#363636!important}#stLeft #mods>div.on{background:var(--st2)!important;color:#fff}#stLeft #mods>div.on:before{color:var(--st);opacity:1}
.stX{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:18px;height:18px;display:flex;align-items:center;justify-content:center;border-radius:4px;font-size:12px;color:var(--dim);opacity:0;cursor:pointer}
#mods>div:hover .stX,#mods>div.on .stX,#stTabs span:hover .stX,#stTabs span.on .stX{opacity:1}.stX:hover{background:rgba(255,255,255,.14);color:#fff}
#stLayers{flex:1;overflow:auto;padding:0 6px 10px}
#stLayers .ly{display:flex;align-items:center;gap:8px;padding:5px 8px 5px 22px;border-radius:6px;color:#ddd;cursor:pointer;white-space:nowrap}
#stLayers .ly:hover{background:#363636}#stLayers .ly.on{background:var(--st2);color:#fff}#stLayers .ly.off{opacity:.45}
#stLayers .ly .ti{width:14px;text-align:center;opacity:.6;font-size:12px;flex:none}#stLayers .ly .nm{flex:1;overflow:hidden;text-overflow:ellipsis}
#stLayers .ly .tg{opacity:0;padding:0 3px;border-radius:4px;font-size:11px}#stLayers .ly:hover .tg,#stLayers .ly .tg.act{opacity:.8}#stLayers .ly .tg:hover{background:#4a4a4a}
#stLayers .empty{color:var(--dim);padding:8px 22px;font-size:12px}
body.st main{position:fixed!important;top:48px;left:250px;right:290px;bottom:0;display:flex;flex-direction:column;z-index:1}
body.st.noInsp main{right:0}
body.st #stage{background:#1e1e1e radial-gradient(#363636 1px,transparent 1px) 0 0/20px 20px!important;padding:40px 40px 80px!important}
body.st #stage::before{display:none}
body.st #addFab,body.st .uxtip{display:none!important}
body.st #stage canvas{filter:drop-shadow(0 10px 30px #0008)}
body.st #bar{left:auto!important;right:14px;bottom:14px!important;transform:none!important;background:#2c2c2c!important;border:1px solid #383838!important;border-radius:9px!important;backdrop-filter:none!important;box-shadow:0 6px 20px #0006}
body.st #bar .zm,body.st #bar button{display:none}
#stZoom{position:absolute;left:14px;bottom:14px;display:flex;align-items:center;gap:2px;background:#2c2c2c;border:1px solid #383838;border-radius:9px;padding:3px;color:#bbb;font-size:12px;z-index:5}
#stZoom button{background:transparent;border:0;color:#ddd;width:26px;height:26px;padding:0;border-radius:6px;font-size:15px}#stZoom button:hover{background:#3a3a3a}#stZoom span{min-width:46px;text-align:center}
#stTabs{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:6px;max-width:calc(100% - 420px);overflow:auto;z-index:5}
#stTabs span{position:relative;padding:6px 28px 6px 12px;border-radius:8px;background:#2c2c2c;border:1px solid #383838;color:#aaa;cursor:pointer;white-space:nowrap;font-size:12.5px}
#stTabs span:hover{color:#fff}#stTabs span.on{color:#fff;border-color:var(--st)}
#stTabs .add{padding:6px 10px}
#stLabel{position:absolute;left:16px;top:12px;color:var(--st);font-weight:600;font-size:12px;z-index:5;pointer-events:none}
body.st #lua{display:none;flex:none;height:32vh;background:#181818!important;border-top:1px solid #383838!important;color:#cfe8b0}
body.st aside.r{position:fixed!important;top:48px!important;right:0!important;bottom:0!important;width:290px!important;border-radius:0!important;border:0!important;border-left:1px solid #383838!important;background:#2c2c2c!important;backdrop-filter:none!important;box-shadow:none!important;padding:0!important;z-index:30}
body.st aside.r details{background:transparent!important;border:0!important;border-top:1px solid #383838!important;border-radius:0!important;margin:0!important;padding:0 14px!important}
body.st aside.r details:first-child{border-top:0!important}
body.st aside.r details[open]{padding-bottom:12px!important}
body.st aside.r summary{font-size:11px!important;font-weight:600!important;color:var(--dim)!important;text-transform:uppercase;letter-spacing:.05em;padding:12px 0!important}
body.st aside.r input,body.st aside.r select,body.st aside.r textarea{background:#383838!important;border:1px solid transparent!important;border-radius:6px!important;color:#e6e6e6!important}
body.st aside.r input:focus,body.st aside.r select:focus,body.st aside.r textarea:focus{border-color:var(--st)!important;outline:0}
body.st aside.r button{background:#383838;border:0;border-radius:6px;color:#e6e6e6}
body.st #drawer{position:fixed!important;top:48px!important;left:0!important;bottom:0!important;width:320px!important;border-radius:0!important;background:#2c2c2c!important;border:0!important;border-right:1px solid #383838!important;z-index:58!important}
body.st #scrim{top:48px}
body.st #aiDock{top:48px!important;left:0!important;bottom:0!important;width:340px!important;border-radius:0!important;border:0!important;border-right:1px solid #383838!important;background:#2c2c2c!important;backdrop-filter:none!important;z-index:40}
body.st .ctxm{background:#2c2c2c;border:1px solid #444;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.55);min-width:240px;max-width:300px}
body.st .ctxm .mi{padding:6px 10px}
body.st .ctxm .mi:hover,body.st .ctxm .mi.hot{background:var(--st2);color:#fff}
body.st .ctxm .mi:hover .ic,body.st .ctxm .mi:hover .k,body.st .ctxm .mi.hot .ic,body.st .ctxm .mi.hot .k{color:#fff}
body.st .ctxm .mi .ic{color:#bbb}
body.st .ctxm .mi.bad{color:#f87171}body.st .ctxm .mi.bad:hover{background:#dc2626;color:#fff}
body.st .ctxm .mi.aim{color:var(--st)}
body.st .ctxm .mi.dis{opacity:.4;pointer-events:none}
body.st .ctxm .sep{background:#444}
.ctxm .mi .arr{margin-left:auto;opacity:.6;padding-left:10px}
.ctxm.sub{z-index:1001}
.ctxm .quick{display:flex;gap:4px;padding:4px 4px 6px}.ctxm .quick button{flex:1;height:30px;padding:0;border:0;border-radius:7px;background:#383838;color:#ddd;font-size:14px;cursor:pointer}.ctxm .quick button:hover{background:var(--st2);color:#fff}.ctxm .quick button.bad:hover{background:#dc2626}

body.st,body.st button,body.st input,body.st select,body.st label,body.st summary,body.st .ctxm,body.st .hint,body.st h1,body.st h2,body.st h3,body.st .uxtoast,body.st #aiDock{font-family:var(--font)!important}
body.st code,body.st textarea#lua,body.st .codeEd,body.st textarea.code,body.st #aiDock pre,body.st .inlEd{font-family:var(--mono)!important}
body.st #stLeft .h,body.st aside.r summary,body.st #drawer h2,body.st .ctxm .lab{font-size:11px!important;font-weight:600!important;letter-spacing:.05em!important;text-transform:uppercase!important;color:var(--dim)!important}
body.st .hint{font-size:12px!important;color:var(--dim)!important;line-height:1.5}
body.st aside.r label,body.st #drawer label{font-size:12.5px}
body.st button.pri,body.st aside.r button.pri,body.st #drawer button.pri{background:var(--st)!important;color:var(--on)!important;border:0!important}
body.st input[type=checkbox],body.st input[type=range]{accent-color:var(--st)}
body.st #stTools button{width:auto;min-width:34px;padding:0 9px;gap:6px;font-size:14px}
body.st #stTools button b{font-weight:500;font-size:12.5px}
@media (max-width:1380px){body.st #stTools button b{display:none}}
#stDesign{margin:10px 10px 4px;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:9px;border:1px solid var(--st2);background:var(--st3);color:#fff;cursor:pointer;text-align:left;font-size:13px;font-weight:600}
#stDesign:hover{background:var(--st2)}#stDesign .ic{width:28px;height:28px;border-radius:7px;background:var(--st);color:var(--on);display:flex;align-items:center;justify-content:center;font-size:15px;flex:none}
#stDesign small{display:block;font-weight:400;color:#bbb;font-size:11.5px;margin-top:1px}
#stLayers .empty{padding:14px 14px;line-height:1.6}
#stLayers .empty button{display:block;width:100%;margin-top:8px;padding:7px;border-radius:7px;border:0;background:#383838;color:#e6e6e6;cursor:pointer;font-size:12.5px}#stLayers .empty button:hover{background:var(--st2)}
.stCount{margin-left:6px;font-weight:500;color:#777}
#stHint{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);color:#777;font-size:12px;z-index:4;pointer-events:none;white-space:nowrap}
body.st #bar .tog span,body.st #bar button{font-size:12px!important;font-family:var(--font)!important}
body.st #bar button{display:inline-block!important;background:#383838;border:0;border-radius:7px;color:#ddd;padding:5px 10px}
body.st #bar button:hover{background:#454545}body.st #bar button.on{background:var(--st2);color:#fff}
body.st #bar .tog input:checked+span{border-color:var(--st)!important;background:var(--st3)!important;color:#fff!important}
body.st #bar .zm{display:none!important}
body.st aside.r details[data-dup]{display:none!important}
`;
  const st = document.createElement('style'); st.id = 'stTheme'; st.textContent = css;
  const keepLast = () => document.head.append(st);
  keepLast(); window.addEventListener('load', () => { keepLast(); setTimeout(keepLast, 1500); });
  document.body.classList.add('st');
  const E = (t, a, ...k) => h(t, a || {}, ...k);
  const TI = { text: 'T', box: '\u25AD', bar: '\u25AC', button: '\u25C9', dial: '\u25CE', image: '\u{1F5BC}' };

  // ------------------------------------------------ top tools
  const brand = document.querySelector('#top .brand');
  const tools = E('div', { id: 'stTools' });
  const kinds = typeof UX_KINDS !== 'undefined' ? UX_KINDS : [];
  const tb = (ic, title, fn, cls, txt) => E('button', { title, className: cls || '', on: { click: ev => { ev.stopPropagation(); fn(ev); } } }, E('span', {}, ic), txt ? E('b', {}, txt) : null);
  tools.append(tb('\u2196', 'Select and move parts', () => { sel = -1; renderAll(); }, 'on', 'Select'));
  kinds.forEach(([ic, n, sub, f]) => tools.append(tb(ic, 'Add ' + n.toLowerCase() + ': ' + sub, () => uxPlace(f(), null), '', n.replace('Text with box', 'Label'))));
  tools.append(tb('{ }', 'Add a live value like speed, lap or position', ev => { const r = ev.currentTarget.getBoundingClientRect(); uxValueMenu(r.left, r.bottom + 6, null); }, '', 'Value'));
  brand && brand.after(tools);
  document.querySelectorAll('#top .acts button').forEach(b => {
    const oc = b.getAttribute('onclick') || '';
    if (/openCatalog/.test(oc)) b.remove();
    if (/openPalette/.test(oc)) { b.textContent = '\u2315 Search'; b.title = 'Search every action (Ctrl+K)'; }
    if (/toggleDrawer/.test(oc)) { b.textContent = '\u2699 Project'; b.title = 'Pack folder, save, open, shortcuts'; }
    if (/toggleAI/.test(oc)) b.textContent = '\u2726 AI coder';
    if (/downloadPack/.test(oc)) b.textContent = '\u2193 Export pack';
  });
  document.querySelectorAll('#top .acts .sep').forEach((x, i) => { if (i) x.remove(); });

  // ------------------------------------------------ left panel
  const left = E('aside', { id: 'stLeft' });
  const mods = $('mods');
  const design = E('button', { id: 'stDesign', title: 'Browse ready-made HUD designs', on: { click: () => openCatalog() } }, E('span', { className: 'ic' }, '\u25A6'), E('span', {}, 'Start from a design', E('small', {}, 'Pick a ready-made HUD to edit')));
  const layH = E('div', { className: 'h' }, 'Layers', E('span', { className: 'stCount' }));
  left.append(design, E('div', { className: 'h' }, 'Modules', E('button', { title: 'New blank module', on: { click: () => addModule(blank()) } }, '+')), mods, layH, E('div', { id: 'stLayers' }));
  document.body.append(left);

  // ------------------------------------------------ canvas overlays
  const stage = $('stage');
  const zoom = $('zoom');
  const zl = E('span', {});
  const setZ = d => { zoom.value = Math.max(+zoom.min, Math.min(+zoom.max, +zoom.value + d)); zoom.dispatchEvent(new Event('input', { bubbles: true })); zoom.dispatchEvent(new Event('change', { bubbles: true })); sync(true); };
  const zoomBox = E('div', { id: 'stZoom' }, E('button', { title: 'Zoom out', on: { click: () => setZ(-1) } }, '\u2212'), zl, E('button', { title: 'Zoom in', on: { click: () => setZ(1) } }, '+'));
  const tabs = E('div', { id: 'stHint' }, 'Right-click a part for options  \u00B7  double-click text to edit  \u00B7  Ctrl+scroll to zoom'), label = E('div', { id: 'stLabel' });
  const main = document.querySelector('main');
  main.style.position = 'fixed';
  stage.parentNode.insertBefore(zoomBox, stage.nextSibling); main.append(tabs, label);
  stage.addEventListener('wheel', ev => { if (ev.ctrlKey) { ev.preventDefault(); setZ(ev.deltaY < 0 ? 1 : -1); } }, { passive: false });

  const closeMod = i => { cur = i; sel = -1; delModule(); };
  const xBtn = i => { const x = E('span', { className: 'stX', title: 'Close (deletes this module)' }, '\u2715'); x.addEventListener('mousedown', ev => ev.stopPropagation()); x.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); closeMod(i); }); return x; };
  function addX() { [...mods.children].forEach((d, i) => { if (!d.querySelector('.stX')) { d.append(xBtn(i)); d.addEventListener('auxclick', ev => { if (ev.button === 1) closeMod(i); }); d.addEventListener('contextmenu', ev => { ev.preventDefault(); modMenu(i, ev.clientX, ev.clientY); }); } }); }
  new MutationObserver(addX).observe(mods, { childList: true }); addX();

  function renderTabs() { return;
    tabs.innerHTML = '';
    P.modules.forEach((m, i) => { const t = E('span', { className: i === cur ? 'on' : '', on: { click: () => { cur = i; sel = -1; renderAll(); } } }, m.name); t.append(xBtn(i)); t.addEventListener('auxclick', ev => { if (ev.button === 1) closeMod(i); }); t.addEventListener('contextmenu', ev => { ev.preventDefault(); modMenu(i, ev.clientX, ev.clientY); }); tabs.append(t); });
    tabs.append(E('span', { className: 'add', title: 'New module', on: { click: () => addModule(blank()) } }, '+'));
  }
  function renderLayers() {
    const L = $('stLayers'); L.innerHTML = ''; const m = M();
    if (!m) { layH.querySelector('.stCount').textContent = ''; L.append(E('div', { className: 'empty' }, 'No modules yet.', E('button', { on: { click: () => openCatalog() } }, '\u25A6 Start from a design'), E('button', { on: { click: () => addModule(blank()) } }, '+ Blank module'))); return; }
    layH.querySelector('.stCount').textContent = m.elements.length || '';
    if (!m.elements.length) { L.append(E('div', { className: 'empty' }, 'This module is empty. Add parts with the tools at the top, or start from a design.', E('button', { on: { click: () => openCatalog() } }, '\u25A6 Start from a design'), E('button', { on: { click: ev => { const r = ev.currentTarget.getBoundingClientRect(); uxAddMenu(r.left, r.bottom + 6, null); } } }, '+ Add a part'))); return; }
    for (let i = m.elements.length - 1; i >= 0; i--) {
      const e = m.elements[i];
      const eye = E('span', { className: 'tg' + (e.hidden ? ' act' : ''), title: e.hidden ? 'Show' : 'Hide', on: { click: ev => { ev.stopPropagation(); e.hidden = !e.hidden; changed(true); } } }, e.hidden ? '\u25CC' : '\u{1F441}');
      const lk = E('span', { className: 'tg' + (e.locked ? ' act' : ''), title: e.locked ? 'Unlock' : 'Lock', on: { click: ev => { ev.stopPropagation(); e.locked = !e.locked; changed(true); } } }, e.locked ? '\u{1F512}' : '\u{1F513}');
      const row = E('div', { className: 'ly' + (i === sel ? ' on' : '') + (e.hidden ? ' off' : ''), on: { click: () => { sel = i; renderAll(); } } }, E('span', { className: 'ti' }, TI[e.type] || '\u2022'), E('span', { className: 'nm' }, elLabel(e)), lk, eye);
      row.addEventListener('contextmenu', ev => { ev.preventDefault(); uxPartMenu(i, ev.clientX, ev.clientY); });
      L.append(row);
    }
  }
  let last = '';
  function sync(force) {
    const m = M();
    zl.textContent = Math.round(+zoom.value * 50) + '%';
    try { const a = (document.body.style.getPropertyValue('--ui') || getComputedStyle(document.documentElement).getPropertyValue('--acc')).trim(); const c = document.createElement('canvas').getContext('2d'); c.fillStyle = a || '#7c5cff'; const x = c.fillStyle.replace('#', ''); if (x.length === 6) { const L = (0.299 * parseInt(x.slice(0, 2), 16) + 0.587 * parseInt(x.slice(2, 4), 16) + 0.114 * parseInt(x.slice(4, 6), 16)) / 255; document.body.style.setProperty('--on', L > 0.6 ? '#111' : '#fff'); } } catch (e) { }
    barBtns();
    label.textContent = m ? m.name + '   ' + Math.round(m.w) + ' \u00D7 ' + Math.round(m.h) : '';
    const key = cur + '|' + sel + '|' + P.modules.map(x => x.name).join(',') + '|' + (m ? m.elements.map(e => e.type + (e.text || e.label || '') + (e.hidden ? 'h' : '') + (e.locked ? 'l' : '') + e.value + e.w).join(';') : '');
    if (!force && key === last) return; last = key; renderTabs(); renderLayers();
  }
  function barBtns() {
    document.querySelectorAll('#bar button').forEach(b => {
      const oc = b.getAttribute('onclick') || '';
      if (/toggleLua/.test(oc)) b.classList.toggle('on', $('lua').style.display === 'block');
      if (/toggleInspector/.test(oc)) b.classList.toggle('on', !document.body.classList.contains('noInsp'));
    });
  }
  function dedupeSide() {
    const S = $('side'); if (!S) return;
    const ds = [...S.querySelectorAll(':scope > details')], t = d => ((d.querySelector('summary') || {}).textContent || '').trim();
    const hasEvery = ds.some(d => /^Every value/.test(t(d)));
    ds.forEach(d => { if (/^Parts/.test(t(d)) || (hasEvery && /^Live values/.test(t(d)))) d.setAttribute('data-dup', ''); });
  }
  new MutationObserver(dedupeSide).observe($('side'), { childList: true }); dedupeSide();
  window.stSync = sync; setInterval(sync, 300); sync(true);

  // one left side thing at a time
  const _ai = window.toggleAI, _dr = window.toggleDrawer;
  window.toggleAI = on => { on = on === undefined ? !document.body.classList.contains('aiOpen') : on; if (on) _dr(false); _ai(on); };
  window.toggleDrawer = on => { on = on === undefined ? !document.body.classList.contains('drawer') : on; if (on && document.body.classList.contains('aiOpen')) _ai(false); _dr(on); };

  // ------------------------------------------------ right-click menus
  let styleClip = null;
  const STYLE_KEYS = ['color', 'alpha', 'radius', 'corners', 'border', 'borderColor', 'borderAlpha', 'bold', 'scale', 'shadow', 'align', 'labelColor', 'track', 'trackAlpha', 'litColor', 'litLabel', 'bg', 'needleColor', 'ringColor', 'labelScale'];
  function closeSub(menu) { menu.querySelectorAll(':scope > .ctxm.sub').forEach(s => s.remove()); menu.querySelectorAll('.mi.hot').forEach(x => x.classList.remove('hot')); }
  function subMi(icon, labelTxt, build) {
    const d = E('div', { className: 'mi has' }, E('span', { className: 'ic' }, icon), E('span', {}, labelTxt), E('span', { className: 'arr' }, '\u203A'));
    const open = () => {
      const menu = d.closest('.ctxm'); if (!menu || d.classList.contains('hot')) return; closeSub(menu); d.classList.add('hot');
      const s = E('div', { className: 'ctxm sub' }, ...build().filter(Boolean)); s.addEventListener('mousedown', ev => ev.stopPropagation()); s.addEventListener('contextmenu', ev => ev.preventDefault());
      menu.append(s); const r = d.getBoundingClientRect(), sr = s.getBoundingClientRect();
      let x = r.right + 4; if (x + sr.width > innerWidth - 6) x = r.left - sr.width - 4;
      s.style.left = Math.max(6, x) + 'px'; s.style.top = Math.max(6, Math.min(r.top - 5, innerHeight - sr.height - 6)) + 'px';
    };
    d.addEventListener('mouseenter', open); d.addEventListener('click', ev => { ev.stopPropagation(); open(); });
    return d;
  }
  // plain items close any open submenu when hovered
  document.addEventListener('mouseover', ev => { const it = ev.target.closest && ev.target.closest('.ctxm > .mi:not(.has)'); if (it) closeSub(it.parentNode); });
  function alignTo(e, how) {
    const m = M(), b = box(e, demo()), pad = typeof PAD !== 'undefined' ? PAD : 4;
    if (how === 'left') e.x += Math.round(pad - b.x);
    if (how === 'centre') e.x += Math.round(m.w / 2 - (b.x + b.w / 2));
    if (how === 'right') e.x += Math.round(m.w - pad - (b.x + b.w));
    if (how === 'top') e.y += Math.round((m.title ? 16 : 3) - b.y);
    if (how === 'middle') e.y += Math.round(m.h / 2 - (b.y + b.h / 2));
    if (how === 'bottom') e.y += Math.round(m.h - 3 - (b.y + b.h));
    if (how === 'both') { e.x += Math.round(m.w / 2 - (b.x + b.w / 2)); e.y += Math.round(m.h / 2 - (b.y + b.h / 2)); }
    changed(true);
  }
  function bindItems(e) {
    const isBar = e.type === 'bar' || e.type === 'dial';
    const list = isBar ? Object.keys(BARS).map(k => [k, BARS[k][0]]) : Object.keys(VALUES).map(k => [k, String(VALUES[k][0])]);
    const q = E('input', { type: 'text', placeholder: 'Search values...' });
    const box2 = E('div', { className: 'scr' });
    const apply = k => { if (isBar) e.value = k; else if (e.type === 'button') e.label = '{' + k + '}'; else e.text = '{' + k + '}'; changed(true); uxToast('Linked to ' + k); };
    const fill = () => { box2.innerHTML = ''; const s = q.value.toLowerCase().trim(); list.filter(([k, n]) => !s || k.toLowerCase().includes(s) || n.toLowerCase().includes(s)).slice(0, 80).forEach(([k, n]) => box2.append(mi('{ }', isBar ? n : '{' + k + '}', () => apply(k), null, '', isBar ? k : n))); };
    q.addEventListener('input', fill); q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const f = box2.querySelector('.mi'); f && f.click(); } }); fill(); setTimeout(() => q.focus(), 0);
    return [E('div', { className: 'hd' }, isBar ? 'Fill from' : 'Show a live value', E('small', {}, isBar ? 'What makes this ' + e.type + ' move' : 'Replaces the text with the value')), E('div', { style: 'padding:2px 8px 6px' }, q), box2];
  }
  window.uxPartMenu = function (i, cx, cy) {
    const m = M(), e = m && m.elements[i]; if (!e) return;
    if (sel !== i) { sel = i; renderAll(); }
    const canBind = ['text', 'button', 'bar', 'dial'].includes(e.type);
    const quick = E('div', { className: 'quick' },
      E('button', { title: 'Duplicate (Ctrl+D)', on: { click: () => { uxClose(); dupEl(); uxToast('Duplicated'); } } }, '\u29C9'),
      E('button', { title: 'Copy (Ctrl+C)', on: { click: () => { uxClose(); clip = JSON.stringify(e); uxToast('Copied'); } } }, '\u2750'),
      E('button', { title: e.locked ? 'Unlock' : 'Lock', on: { click: () => { uxClose(); e.locked = !e.locked; changed(true); } } }, e.locked ? '\u{1F513}' : '\u{1F512}'),
      E('button', { title: e.hidden ? 'Show' : 'Hide', on: { click: () => { uxClose(); e.hidden = !e.hidden; changed(true); } } }, '\u{1F441}'),
      E('button', { title: 'Delete (Del)', className: 'bad', on: { click: () => { uxClose(); uxDelete(); } } }, '\u{1F5D1}'));
    uxMenu(cx, cy, [
      E('div', { className: 'hd' }, TYPE_NAME[e.type] + (e.locked ? '  (locked)' : '') + (e.hidden ? '  (hidden)' : ''), E('small', {}, elLabel(e))),
      quick,
      (e.type === 'text' || e.type === 'button') ? mi('\u270E', 'Edit text', () => { const r = cv.getBoundingClientRect(), b = box(e, demo()); cv.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.left + OX + (b.x + b.w / 2) * Z, clientY: r.top + OY + (b.y + b.h / 2) * Z })); }, 'Dbl-click') : null,
      mi('\u2699', 'All settings', () => uxOpenPanel('part'), null),
      clip ? mi('\u2398', 'Paste', () => uxPaste(null), 'Ctrl+V') : null,
      mi('\u{1F58C}', 'Copy style', () => { styleClip = {}; STYLE_KEYS.forEach(k => { if (e[k] !== undefined) styleClip[k] = JSON.parse(JSON.stringify(e[k])); }); uxToast('Style copied'); }, 'Ctrl+Alt+C'),
      mi('\u{1F58C}', 'Paste style', () => pasteStyle(e), 'Ctrl+Alt+V', styleClip ? '' : 'dis'),
      sep(),
      subMi('\u25CF', 'Colour', () => [E('div', { className: 'sws' }, ...UX_SW().map(([c, n]) => E('button', { title: n, className: e.color === c ? 'on' : '', style: 'background:' + hex6(c, m), on: { click: () => { uxClose(); e.color = c; changed(true); } } }))), E('div', { className: 'hexRow' }, E('input', { type: 'color', value: hex6(e.color || 'ink', m), on: { input: ev => { e.color = ev.target.value; changed(true); } } }))]),
      subMi('\u2630', 'Align', () => [mi('\u2590', 'Left', () => alignTo(e, 'left')), mi('\u2503', 'Centre', () => alignTo(e, 'centre')), mi('\u258C', 'Right', () => alignTo(e, 'right')), sep(), mi('\u2594', 'Top', () => alignTo(e, 'top')), mi('\u2501', 'Middle', () => alignTo(e, 'middle')), mi('\u2581', 'Bottom', () => alignTo(e, 'bottom')), sep(), mi('\u25A2', 'Centre in module', () => alignTo(e, 'both'))]),
      subMi('\u21C5', 'Arrange', () => [mi('\u23EB', 'Bring to front', () => uxLayer('front')), mi('\u25B2', 'Bring forward', () => moveEl(1), ']'), mi('\u25BC', 'Send backward', () => moveEl(-1), '['), mi('\u23EC', 'Send to back', () => uxLayer('back'))]),
      canBind ? subMi('\u{1F517}', 'Link to value', () => bindItems(e)) : null,
      e.type === 'button' ? subMi('\u2328', 'Light up on key', () => ['none', 'forward', 'back', 'left', 'right'].map(k => mi(e.lit === k ? '\u2713' : '', k === 'none' ? 'Never' : k[0].toUpperCase() + k.slice(1) + ' key', () => { e.lit = k; changed(true); }))) : null,
      sep(),
      mi('\u2726', 'Ask AI about this part', () => askAI(e), null, 'aim'),
      mi('\u2715', 'Delete', uxDelete, 'Del', 'bad')
    ].filter(Boolean));
  };
  function pasteStyle(e) { if (!styleClip) return; Object.keys(styleClip).forEach(k => { e[k] = JSON.parse(JSON.stringify(styleClip[k])); }); changed(true); uxToast('Style pasted'); }
  function askAI(e) {
    toggleAI(true);
    setTimeout(() => { const t = document.querySelector('#aiDock textarea'); if (!t) return; t.value = 'For the "' + elLabel(e) + '" ' + TYPE_NAME[e.type].toLowerCase() + ': '; t.focus(); t.setSelectionRange(t.value.length, t.value.length); }, 80);
  }
  function modMenu(i, cx, cy) {
    if (cur !== i) { cur = i; sel = -1; renderAll(); }
    const m = P.modules[i];
    uxMenu(cx, cy, [E('div', { className: 'hd' }, m.name, E('small', {}, Math.round(m.w) + ' \u00D7 ' + Math.round(m.h) + '  \u2022  ' + m.elements.length + ' parts')),
      mi('\u270E', 'Rename', () => { const n = prompt('Module name', m.name); if (n && n.trim()) { m.name = n.trim(); changed(true); } }),
      mi('\u29C9', 'Duplicate', () => dupModule()),
      mi('\u2699', 'Module settings', () => uxOpenPanel('module')),
      typeof downloadLua === 'function' ? mi('\u2193', 'Download .lua', () => downloadLua()) : null,
      sep(),
      mi('\u2715', 'Close and delete', () => closeMod(i), null, 'bad')].filter(Boolean));
  }
  window.addEventListener('keydown', ev => {
    if (!(ev.ctrlKey || ev.metaKey) || !ev.altKey || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) return;
    const e = M() && M().elements[sel]; if (!e) return;
    const k = ev.key.toLowerCase();
    if (k === 'c') { ev.preventDefault(); styleClip = {}; STYLE_KEYS.forEach(x => { if (e[x] !== undefined) styleClip[x] = JSON.parse(JSON.stringify(e[x])); }); uxToast('Style copied'); }
    if (k === 'v') { ev.preventDefault(); pasteStyle(e); }
  });
})();
