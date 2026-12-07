// plus.js: autosave + restore, tour, live preview, guide labels, groups, ask AI,
// AI before/after, version history, export modal + pack icon, import pack, shortcuts, small screens
(function () {
'use strict';
const ls = localStorage;
const E = (t, a = {}, ...k) => { const e = document.createElement(t); for (const x in a) { if (x === 'on') { for (const ev in a.on) e.addEventListener(ev, a.on[ev]); } else if (x === 'style') e.style.cssText = a.style; else if (x === 'html') e.innerHTML = a.html; else if (x === 'cls') e.className = a.cls; else if (x.startsWith('data-')) e.setAttribute(x, a[x]); else e[x] = a[x]; } k.flat().forEach(c => c != null && e.append(c.nodeType ? c : String(c))); return e; };
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = {
  play: svg('<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>'),
  stop: svg('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  unlock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
  eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeoff: svg('<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>'),
  spark: svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
  group: svg('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M15 7h4v4M7 15v4h4"/>'),
  undo: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
  check: svg('<path d="M5 12l5 5L20 7"/>'),
  upload: svg('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  monitor: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
};
const typing = e => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); };
const toast = (m) => { try { uxToast(m); } catch (e) { } };
const ago = t => { const s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; const d = Math.round(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago'; };
const when = t => { const d = new Date(t), n = new Date(); const hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); if (d.toDateString() === n.toDateString()) return 'Today ' + hm; const y = new Date(n - 864e5); if (d.toDateString() === y.toDateString()) return 'Yesterday ' + hm; return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + hm; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const uiCol = () => (getComputedStyle(document.body).getPropertyValue('--ui') || '#008b8b').trim() || '#008b8b';
const packName = () => P.packName || (P.folder ? P.folder.replace(/[_-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'My HUD');
const DEF_DESC = 'Made with part1cle HUD editor';
const packDesc = () => P.packDesc != null && P.packDesc !== '' ? P.packDesc : DEF_DESC;
const setProject = (np) => { P = fixProject(np); cur = 0; sel = -1; multi.clear(); save(); commit(); renderAll(); };

// ---------------------------------------------------------------- styles
const css = `
.pxI svg,.pxB svg{width:15px;height:15px;flex:none}
.pxB{all:unset;box-sizing:border-box;display:inline-flex!important;align-items:center;justify-content:center;gap:7px;height:32px;padding:0 13px;border-radius:8px;font:600 12.5px/1 Inter,system-ui,sans-serif!important;cursor:pointer;color:var(--ink,#e3f1f2);background:var(--raise,#15282c);border:1px solid var(--line,#1f3a3f);white-space:nowrap;transition:filter .12s,background .12s}
.pxB:hover{filter:brightness(1.18)}
.pxB.pri{background:var(--ui,#008b8b);border-color:transparent;color:#fff}
.pxB.gh{background:transparent}
.pxB.dan{color:#ff8a8a}
.pxB.sm{height:26px;padding:0 9px;font-size:11.5px!important;border-radius:7px}
.pxBack{position:fixed;inset:0;z-index:9000;background:rgba(3,8,9,.62);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;animation:pxF .14s}
@keyframes pxF{from{opacity:0}}
.pxM{width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 40px);overflow:auto;background:var(--card,#0f1d20);border:1px solid var(--line,#1f3a3f);border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.55);color:var(--ink,#e3f1f2);font:13px/1.45 Inter,system-ui,sans-serif;padding:20px 22px}
.pxM h3{margin:0 0 4px;font:700 16px/1.3 Inter,system-ui,sans-serif}
.pxM .sub{color:var(--dim,#86a3a7);font-size:12.5px;margin:0 0 14px}
.pxM .ft{display:flex;gap:8px;justify-content:flex-end;margin-top:18px;align-items:center}
.pxM .ft .sp{flex:1}
.pxM label.f{display:block;font:600 11px/1 Inter,system-ui,sans-serif;color:var(--dim,#86a3a7);text-transform:uppercase;letter-spacing:.06em;margin:12px 0 6px}
.pxM input.t,.pxM textarea.t{all:unset;box-sizing:border-box;width:100%;padding:9px 11px;border-radius:8px;background:var(--bg,#0b1416);border:1px solid var(--line,#1f3a3f);color:var(--ink,#e3f1f2);font:13px/1.4 Inter,system-ui,sans-serif}
.pxM textarea.t{min-height:64px;white-space:pre-wrap}
.pxM input.t:focus,.pxM textarea.t:focus{border-color:var(--ui,#008b8b)}
.pxCard{display:flex;gap:12px;align-items:center;padding:12px;border-radius:10px;background:var(--bg,#0b1416);border:1px solid var(--line,#1f3a3f)}
.pxCard .ic{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--ui,#008b8b) 22%,transparent);color:var(--ui,#008b8b)}
.pxCard .ic svg{width:20px;height:20px}
.pxCard b{display:block;font-size:13.5px}.pxCard span{color:var(--dim,#86a3a7);font-size:12px}
#pxSaved{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:13px;font:600 11.5px/1 Inter,system-ui,sans-serif;color:var(--dim,#86a3a7);background:var(--raise,#15282c);border:1px solid var(--line,#1f3a3f);margin-left:10px;white-space:nowrap}
#pxSaved i{width:7px;height:7px;border-radius:50%;background:#3ccf8e;box-shadow:0 0 6px #3ccf8e}
#pxSaved.ing i{background:#f2c14e;box-shadow:0 0 6px #f2c14e}
/* tour */
#pxTourRing{position:fixed;z-index:9100;border-radius:10px;box-shadow:0 0 0 9999px rgba(3,8,9,.62),0 0 0 2px var(--ui,#008b8b),0 0 18px var(--ui,#008b8b);pointer-events:none;transition:all .25s}
#pxTourTip{position:fixed;z-index:9101;width:290px;background:var(--card,#0f1d20);border:1px solid var(--ui,#008b8b);border-radius:12px;padding:14px 16px;color:var(--ink,#e3f1f2);font:13px/1.45 Inter,system-ui,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.5)}
#pxTourTip .st{font:700 10.5px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--ui,#008b8b);margin-bottom:6px}
#pxTourTip h4{margin:0 0 5px;font:700 14.5px/1.3 Inter,system-ui,sans-serif}
#pxTourTip p{margin:0;color:var(--dim,#86a3a7)}
#pxTourTip .pg{display:flex;gap:4px;margin:12px 0}
#pxTourTip .pg i{flex:1;height:3px;border-radius:2px;background:var(--line,#1f3a3f)}#pxTourTip .pg i.on{background:var(--ui,#008b8b)}
#pxTourTip .ft{display:flex;justify-content:space-between}
/* preview */
#pxPV{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;display:flex;gap:16px;align-items:center;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--card,#0f1d20) 94%,transparent);border:1px solid var(--line,#1f3a3f);box-shadow:0 14px 40px rgba(0,0,0,.45);color:var(--ink,#e3f1f2);font:12px/1.3 Inter,system-ui,sans-serif}
#pxPV .kb{display:grid;grid-template-columns:repeat(3,30px);gap:4px}
#pxPV kbd{all:unset;box-sizing:border-box;height:30px;border-radius:7px;display:flex;align-items:center;justify-content:center;font:700 12px/1 Inter,system-ui,sans-serif;background:var(--bg,#0b1416);border:1px solid var(--line,#1f3a3f);border-bottom-width:3px;color:var(--dim,#86a3a7);transition:all .06s}
#pxPV kbd.on{background:var(--ui,#008b8b);border-color:color-mix(in srgb,var(--ui,#008b8b) 60%,#000);color:#fff;transform:translateY(1px)}
#pxPV .mods{display:flex;flex-direction:column;gap:4px}#pxPV .mods kbd{width:58px;height:22px;font-size:10.5px}
#pxPV .rd{display:grid;grid-template-columns:repeat(4,auto);gap:4px 14px;padding:0 12px;border-left:1px solid var(--line,#1f3a3f);border-right:1px solid var(--line,#1f3a3f)}
#pxPV .rd div{display:flex;flex-direction:column;min-width:52px}#pxPV .rd small{color:var(--dim,#86a3a7);font-size:10px;text-transform:uppercase;letter-spacing:.06em}#pxPV .rd b{font:700 14px/1.2 'JetBrains Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#pxPV .bt{display:flex;flex-direction:column;gap:5px}
#pxPVTag{position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:16px;background:var(--ui,#008b8b);color:#fff;font:700 11.5px/1 Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35)}
#pxPVTag i{width:7px;height:7px;border-radius:50%;background:#fff;animation:pxBl 1s infinite}@keyframes pxBl{50%{opacity:.25}}
html body.pxPVOn #bar,html body.pxPVOn #bar#bar,html body.pxPVOn .zoomBox,html body.pxPVOn #stZoom{display:none!important}
html body.pxPVOn #cv{pointer-events:none}
/* guides + multi */
#pxOv{position:fixed;inset:0;pointer-events:none;z-index:40}
#pxOv .gl{position:fixed;transform:translate(-50%,-50%);padding:2px 7px;border-radius:5px;background:var(--ui,#008b8b);color:#fff;font:700 10.5px/1.4 Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.35)}
#pxOv .gl.gap{background:#f2c14e;color:#1b1400}
#pxOv .ms{position:fixed;border:1.5px dashed var(--ui,#008b8b);border-radius:3px;background:color-mix(in srgb,var(--ui,#008b8b) 10%,transparent)}
#pxOv .gb{position:fixed;border:1px solid color-mix(in srgb,var(--ui,#008b8b) 70%,transparent);border-radius:4px}
#pxOv .gb span{position:absolute;top:-17px;left:-1px;padding:1px 6px;border-radius:4px 4px 0 0;background:var(--ui,#008b8b);color:#fff;font:700 9.5px/1.4 Inter,system-ui,sans-serif;white-space:nowrap}
/* layers */
#stLayers .tg svg{width:13px;height:13px;display:block}
#stLayers .ly.pxMS{outline:1.5px dashed var(--ui,#008b8b);outline-offset:-2px}
#stLayers .ly.pxInG{margin-left:14px!important;border-left:2px solid color-mix(in srgb,var(--ui,#008b8b) 55%,transparent)!important}
#stLayers .pxGH{display:flex;align-items:center;gap:7px;height:26px;padding:0 8px;margin-top:4px;border-radius:6px;cursor:pointer;color:var(--ink,#e3f1f2);font:700 11.5px/1 Inter,system-ui,sans-serif;background:color-mix(in srgb,var(--ui,#008b8b) 14%,transparent)}
#stLayers .pxGH svg{width:13px;height:13px;color:var(--ui,#008b8b)}#stLayers .pxGH small{margin-left:auto;color:var(--dim,#86a3a7);font-weight:600}
/* ask ai */
#pxAsk{position:fixed;z-index:9200;width:320px;background:var(--card,#0f1d20);border:1px solid var(--line,#1f3a3f);border-radius:12px;padding:12px;box-shadow:0 18px 50px rgba(0,0,0,.55);color:var(--ink,#e3f1f2);font:12.5px/1.4 Inter,system-ui,sans-serif}
#pxAsk .hd{display:flex;align-items:center;gap:7px;font-weight:700;margin-bottom:9px}#pxAsk .hd svg{width:15px;height:15px;color:var(--ui,#008b8b)}
#pxAsk .chip{display:inline-block;padding:2px 7px;border-radius:5px;background:var(--raise,#15282c);border:1px solid var(--line,#1f3a3f);font-weight:600;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle}
#pxAsk textarea{all:unset;box-sizing:border-box;width:100%;min-height:62px;padding:8px 10px;border-radius:8px;background:var(--bg,#0b1416);border:1px solid var(--line,#1f3a3f);white-space:pre-wrap;font:12.5px/1.4 Inter,system-ui,sans-serif}#pxAsk textarea:focus{border-color:var(--ui,#008b8b)}
#pxAsk .sg{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0}#pxAsk .sg button{all:unset;cursor:pointer;padding:4px 8px;border-radius:12px;font-size:11px;background:var(--raise,#15282c);border:1px solid var(--line,#1f3a3f);color:var(--dim,#86a3a7)}#pxAsk .sg button:hover{color:var(--ink,#e3f1f2);border-color:var(--ui,#008b8b)}
#pxAsk .ft{display:flex;align-items:center;gap:8px}#pxAsk .ft small{flex:1;color:var(--dim,#86a3a7);font-size:10.5px}
/* ai edit card */
.pxEd{margin-top:8px;border:1px solid var(--line,#1f3a3f);border-radius:10px;background:var(--bg,#0b1416);padding:10px;font:12px/1.4 Inter,system-ui,sans-serif}
.pxEd .ba{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pxEd .ba div{display:flex;flex-direction:column;gap:4px}.pxEd .ba small{font:700 9.5px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--dim,#86a3a7)}.pxEd .ba div:last-child small{color:var(--ui,#008b8b)}
.pxEd .ba img{width:100%;height:64px;object-fit:contain;border-radius:6px;background:#060c0d;border:1px solid var(--line,#1f3a3f);image-rendering:pixelated}
.pxEd .ba div:last-child img{border-color:color-mix(in srgb,var(--ui,#008b8b) 60%,transparent)}
.pxEd ul{margin:9px 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px}.pxEd li{display:flex;gap:6px;color:var(--dim,#86a3a7)}.pxEd li b{color:var(--ink,#e3f1f2);font-weight:600}.pxEd li i{font-style:normal;font-weight:800;width:10px;flex:none}.pxEd li.a i{color:#3ccf8e}.pxEd li.r i{color:#ff8a8a}.pxEd li.c i{color:#f2c14e}
.pxEd .ft{display:flex;gap:6px;align-items:center}.pxEd .ft .note{color:var(--dim,#86a3a7);font-size:11px}
/* history */
#pxHist{position:fixed;top:80px;right:68px;bottom:12px;width:300px;z-index:30;display:none;flex-direction:column;background:var(--card,#0f1d20);border:1px solid var(--line,#1f3a3f);border-radius:12px;overflow:hidden;color:var(--ink,#e3f1f2);font:12.5px/1.4 Inter,system-ui,sans-serif}
html body.pxHistOn #pxHist{display:flex}
html body.st.dash.pxHistOn aside.r#side#side#side,html body.st.dash.pxHistOn #aiDock#aiDock#aiDock,html body.pxHistOn aside.r,html body.pxHistOn #aiDock{display:none!important}
#pxHist .hd{padding:14px 14px 10px;border-bottom:1px solid var(--line,#1f3a3f)}#pxHist .hd h3{margin:0;font:700 14px/1.3 Inter,system-ui,sans-serif}#pxHist .hd p{margin:2px 0 10px;color:var(--dim,#86a3a7);font-size:11.5px}
#pxHist .nm{display:flex;gap:6px;margin-top:8px}#pxHist .nm input{all:unset;box-sizing:border-box;flex:1;min-width:0;height:28px;padding:0 9px;border-radius:7px;background:var(--bg,#0b1416);border:1px solid var(--line,#1f3a3f);font-size:12px}
#pxHist .ls{flex:1;overflow:auto;padding:8px 10px 14px}
#pxHist .day{font:700 10px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--dim,#86a3a7);margin:12px 4px 6px}
#pxHist .v{position:relative;padding:8px 10px 8px 24px;border-radius:8px;cursor:pointer}#pxHist .v:hover{background:var(--raise,#15282c)}#pxHist .v.open{background:var(--raise,#15282c)}
#pxHist .v:before{content:'';position:absolute;left:9px;top:13px;width:7px;height:7px;border-radius:50%;background:var(--line,#1f3a3f);border:1.5px solid var(--dim,#86a3a7)}#pxHist .v.now:before{background:var(--ui,#008b8b);border-color:var(--ui,#008b8b)}#pxHist .v.ai:before{border-color:var(--ui,#008b8b)}#pxHist .v.man:before{background:#f2c14e;border-color:#f2c14e}
#pxHist .v b{display:block;font-weight:600}#pxHist .v small{color:var(--dim,#86a3a7);font-size:11px}#pxHist .v .ds{color:var(--dim,#86a3a7);font-size:11.5px;margin-top:2px}
#pxHist .v img{display:block;width:100%;margin:8px 0;border-radius:6px;background:#060c0d;border:1px solid var(--line,#1f3a3f);image-rendering:pixelated}
#pxHist .v .bt{display:flex;gap:6px}
#pxHist .empty{color:var(--dim,#86a3a7);text-align:center;padding:30px 10px}
/* export */
.pxEx{display:grid;grid-template-columns:128px 1fr;gap:16px;align-items:start}
.pxEx canvas.ic{width:128px;height:128px;border-radius:10px;image-rendering:pixelated;border:1px solid var(--line,#1f3a3f)}
.pxEx .hint{color:var(--dim,#86a3a7);font-size:11.5px;margin-top:6px}
.pxMc{margin-top:14px;padding:10px;border-radius:8px;background:#000;border:2px solid #4a4a4a}.pxMc canvas{display:block;image-rendering:pixelated;width:100%}
.pxMcL{font:700 10px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--dim,#86a3a7);margin:14px 0 6px}
/* drop */
#pxDrop{position:fixed;inset:0;z-index:9300;display:none;align-items:center;justify-content:center;background:rgba(3,8,9,.72);backdrop-filter:blur(3px);pointer-events:none}
#pxDrop.on{display:flex}#pxDrop div{padding:40px 60px;border-radius:18px;border:2px dashed var(--ui,#008b8b);background:color-mix(in srgb,var(--ui,#008b8b) 10%,var(--card,#0f1d20));text-align:center;color:var(--ink,#e3f1f2);font:13px/1.5 Inter,system-ui,sans-serif}#pxDrop svg{width:38px;height:38px;color:var(--ui,#008b8b)}#pxDrop b{display:block;font-size:17px;margin:8px 0 4px}#pxDrop span{color:var(--dim,#86a3a7)}
/* shortcuts */
.pxKs{display:grid;grid-template-columns:1fr 1fr;gap:4px 26px}.pxKs h5{grid-column:span 1;margin:10px 0 4px;font:700 10.5px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--ui,#008b8b)}
.pxKs .r{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid color-mix(in srgb,var(--line,#1f3a3f) 60%,transparent)}.pxKs .r span{color:var(--ink,#e3f1f2)}
.pxKs kbd,.pxM kbd{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 5px;margin-left:3px;border-radius:5px;background:var(--bg,#0b1416);border:1px solid var(--line,#1f3a3f);border-bottom-width:2px;font:700 10.5px/1 Inter,system-ui,sans-serif;color:var(--dim,#86a3a7)}
/* small screen */
#pxMob{position:fixed;inset:0;z-index:9500;background:var(--bg,#0b1416);display:flex;align-items:center;justify-content:center;padding:24px;color:var(--ink,#e3f1f2);font:14px/1.5 Inter,system-ui,sans-serif;text-align:center}
#pxMob .in{max-width:340px}#pxMob .ic{width:64px;height:64px;margin:0 auto 16px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--ui,#008b8b) 20%,transparent);color:var(--ui,#008b8b)}#pxMob .ic svg{width:32px;height:32px}
#pxMob h2{margin:0 0 8px!important;font:700 21px/1.25 Inter,system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:var(--ink,#e3f1f2)!important}#pxMob p{color:var(--dim,#86a3a7);margin:0 0 22px}#pxMob .pxB{width:100%;height:42px;margin-bottom:8px;font-size:14px!important}
`;
document.head.append(E('style', { id: 'pxCss', textContent: css }));

// ---------------------------------------------------------------- modal helper
let modalOpen = null;
function modal(build, opts = {}) {
  closeModal();
  const box = E('div', { cls: 'pxM' });
  const back = E('div', { cls: 'pxBack', on: { mousedown: e => { if (e.target === back && !opts.sticky) closeModal(); } } }, box);
  if (opts.width) box.style.width = `min(${opts.width}px,calc(100vw - 32px))`;
  build(box, closeModal);
  document.body.append(back); modalOpen = back;
  const f = box.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 30);
  return back;
}
function closeModal() { if (modalOpen) { modalOpen.remove(); modalOpen = null; } }
window.addEventListener('keydown', e => { if (e.key === 'Escape' && modalOpen && !modalOpen.dataset.sticky) { closeModal(); e.stopImmediatePropagation(); } }, true);

// ---------------------------------------------------------------- thumbnails
function shot(maxW = 260, maxH = 110, type = 'image/png') {
  try {
    const cv = document.getElementById('cv'); const m = M();
    const sw = Math.max(1, Math.round(m.w * Z)), sh = Math.max(1, Math.round(m.h * Z));
    const k = Math.min(maxW / sw, maxH / sh, 1);
    const c = E('canvas'); c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
    const g = c.getContext('2d'); g.fillStyle = '#060c0d'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
    g.drawImage(cv, Math.round(OX), Math.round(OY), sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL(type, .7);
  } catch (e) { return ''; }
}
const frames = (n = 2) => new Promise(r => { const f = () => (n-- <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });

// ---------------------------------------------------------------- 1. autosave + restore
const hadSaved = !!ls.getItem('pbh-maker');
const savedAt = +ls.getItem('pbh-saved-at') || 0;
const _save = save;
let savedT = 0;
save = function () {
  const r = _save.apply(this, arguments);
  ls.setItem('pbh-saved-at', Date.now());
  const p = document.getElementById('pxSaved');
  if (p) { p.classList.add('ing'); p.lastChild.textContent = 'Saving…'; clearTimeout(savedT); savedT = setTimeout(() => { p.classList.remove('ing'); p.lastChild.textContent = 'All changes saved'; }, 500); }
  return r;
};
function savedPill() {
  if (document.getElementById('pxSaved')) return;
  const th = document.getElementById('dTheme'); const top = document.getElementById('top'); if (!top) return;
  const pill = E('span', { id: 'pxSaved', title: 'Your work saves in this browser as you go' }, E('i'), 'All changes saved');
  if (th && th.parentNode) th.after(pill); else top.append(pill);
}
function restorePrompt() {
  if (!hadSaved || sessionStorage.getItem('pbh-restored')) return false;
  const st = JSON.stringify(fixProject(starter())); if (JSON.stringify(P) === st) return false;
  sessionStorage.setItem('pbh-restored', '1');
  const n = (P.modules || []).length;
  modal((b, close) => {
    b.append(
      E('h3', {}, 'Welcome back'),
      E('p', { cls: 'sub' }, 'Your last project is saved in this browser.'),
      E('div', { cls: 'pxCard' }, E('div', { cls: 'ic', html: IC.folder }), E('div', {}, E('b', {}, packName()), E('span', {}, `${n} module${n === 1 ? '' : 's'}${savedAt ? ' · last change ' + ago(savedAt) : ''}`))),
      E('div', { cls: 'ft' },
        E('button', { cls: 'pxB gh', on: { click: () => { snap('Before starting fresh', 'Your project before you started a new one', null, 'man'); setProject(starter()); close(); toast('Started a new project. Your old one is in Version history.'); } } }, 'Start fresh'),
        E('button', { cls: 'pxB pri', autofocus: true, on: { click: close } }, 'Restore my work')));
  }, { width: 420 });
  return true;
}

// ---------------------------------------------------------------- 2. tour
const exportBtn = () => [...document.querySelectorAll('#top button')].find(b => /export/i.test(b.textContent));
const TOUR = [
  { el: () => document.getElementById('dAdd'), t: 'Add a part', d: 'Text, bars, buttons, images and more. Pick one and it lands in the middle of your module.' },
  { el: () => document.querySelector('main'), t: 'Your HUD', d: 'Drag parts to move them and pull the corner to resize. Right-click a part for quick actions. The tabs on top switch modules.' },
  { el: () => document.getElementById('dRail') || document.querySelector('aside.r'), t: 'Settings and AI coder', d: 'Change the selected part here. Switch to the AI coder to describe a change in plain words and it builds it for you.' },
  { el: () => document.getElementById('pxPrevBtn') || exportBtn(), t: 'Preview and export', d: 'Press Preview (or P) to drive your HUD with WASD, then Export to get a resource pack for Minecraft. Press ? any time for shortcuts.' },
];
let tourI = -1;
function tour(i = 0) {
  endTour(); tourI = i; const s = TOUR[i]; const el = s.el(); if (!el) return i + 1 < TOUR.length ? tour(i + 1) : endTour(true);
  const r = el.getBoundingClientRect(), pad = 6;
  const ring = E('div', { id: 'pxTourRing', style: `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px` });
  const tip = E('div', { id: 'pxTourTip' },
    E('div', { cls: 'st' }, `Step ${i + 1} of ${TOUR.length}`), E('h4', {}, s.t), E('p', {}, s.d),
    E('div', { cls: 'pg' }, TOUR.map((_, k) => E('i', { cls: k <= i ? 'on' : '' }))),
    E('div', { cls: 'ft' }, E('button', { cls: 'pxB gh sm', on: { click: () => endTour(true) } }, 'Skip tour'),
      E('button', { cls: 'pxB pri sm', on: { click: () => (i + 1 < TOUR.length ? tour(i + 1) : endTour(true)) } }, i + 1 < TOUR.length ? 'Next' : 'Got it')));
  document.body.append(ring, tip);
  const tw = 290, th = tip.offsetHeight, W = innerWidth, H = innerHeight; let x, y;
  if (r.width > W * .45) { x = r.left + r.width / 2 - tw / 2; y = r.top + r.height / 2 - th / 2; }
  else if (r.right + 16 + tw < W) { x = r.right + 16; y = r.top; }
  else if (r.left - 16 - tw > 0) { x = r.left - 16 - tw; y = r.top; }
  else { x = r.left + r.width / 2 - tw / 2; y = r.bottom + 14; }
  tip.style.left = Math.max(10, Math.min(W - tw - 10, x)) + 'px'; tip.style.top = Math.max(10, Math.min(H - th - 10, y)) + 'px';
}
function endTour(done) { document.getElementById('pxTourRing')?.remove(); document.getElementById('pxTourTip')?.remove(); if (done) { ls.setItem('pbh-tour-done', '1'); tourI = -1; } }
window.addEventListener('keydown', e => { if (tourI >= 0 && document.getElementById('pxTourTip')) { if (e.key === 'Escape') { endTour(true); e.stopImmediatePropagation(); } else if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); tourI + 1 < TOUR.length ? tour(tourI + 1) : endTour(true); } } }, true);
window.addEventListener('resize', () => { if (tourI >= 0 && document.getElementById('pxTourTip')) tour(tourI); });
window.pxTour = () => tour(0);

// ---------------------------------------------------------------- 3. live preview
const PV = { on: false, auto: false, keys: {}, kmh: 0, top: 0, turn: 0, drift: 0, g: 0, dist: 0, lap: 1, laps: 3, lapT: 0, best: 0, last: 0, air: 0, at: 0, el: null };
const LAPLEN = 1600;
const fmtT = s => { const m = Math.floor(s / 60), r = s - m * 60; return (m ? m + ':' + (r < 10 ? '0' : '') : '') + r.toFixed(3); };
const _demo = demo;
demo = function () {
  const v = _demo.apply(this, arguments);
  if (!PV.on) return v;
  const k = PV.keys, kmh = Math.round(PV.kmh);
  v.kmh = v.speed = kmh; v.mph = Math.round(kmh / 1.609); v.ms = (kmh / 3.6).toFixed(1); v.knots = Math.round(kmh / 1.852); v.hkmh = kmh; v.top = Math.round(PV.top);
  v.driftraw = Math.round(PV.drift); v.drift = Math.abs(v.driftraw); v.driftside = v.driftraw < -1 ? 'L' : v.driftraw > 1 ? 'R' : '';
  v.turnraw = Math.round(PV.turn); v.turn = Math.abs(v.turnraw); v.g = PV.g.toFixed(1);
  v.w = k.w ? 1 : 0; v.a = k.a ? 1 : 0; v.s = k.s ? 1 : 0; v.d = k.d ? 1 : 0;
  v.keys = (k.w ? 'W' : '') + (k.a ? 'A' : '') + (k.s ? 'S' : '') + (k.d ? 'D' : '');
  v.ground = PV.air > 0 ? 0 : 1;
  v.lap = PV.lap; v.laps = PV.laps; v.lapsdone = PV.lap - 1; v.cp = Math.floor(PV.dist / LAPLEN * 14); v.cps = 14;
  if (PV.best) { v.best = fmtT(PV.best); v.pb = v.best; }
  if (PV.best && PV.lapT > 1) { const d = PV.lapT - PV.best * (PV.dist / LAPLEN); v.delta = (d >= 0 ? '+' : '-') + Math.abs(d).toFixed(3); }
  (P.vars || []).forEach(c => { if (c.key) try { v[c.key] = customJS(c, v); } catch (e) { } });
  return v;
};
function pvStep(dt) {
  const k = PV.keys;
  if (PV.auto) { PV.at += dt; const ph = PV.at % 9; k.w = ph < 7.2; k.s = ph > 8.2; k.a = ph > 2 && ph < 3.4; k.d = ph > 5 && ph < 6.1; }
  const v0 = PV.kmh;
  if (k.w) PV.kmh += (PV.kmh < 90 ? 70 : 32) * dt; else PV.kmh -= 14 * dt;
  if (k.s) PV.kmh -= 130 * dt;
  PV.kmh = Math.max(0, Math.min(190, PV.kmh)); PV.top = Math.max(PV.top, PV.kmh);
  const steer = (k.a ? -1 : 0) + (k.d ? 1 : 0), grip = Math.min(1, PV.kmh / 35);
  PV.turn += ((steer * 95 * grip) - PV.turn) * Math.min(1, dt * 6);
  const want = steer && PV.kmh > 30 ? steer * Math.min(42, PV.kmh / 3.2) : 0;
  PV.drift += (want - PV.drift) * Math.min(1, dt * (want ? 1.6 : 3.5));
  const ms = PV.kmh / 3.6, along = ((PV.kmh - v0) / 3.6) / Math.max(dt, 1e-3), side = ms * (PV.turn * Math.PI / 180);
  PV.g += (Math.min(4, Math.hypot(along, side) / 9.81) - PV.g) * Math.min(1, dt * 5);
  if (PV.air > 0) PV.air -= dt;
  if (PV.kmh > .5) { PV.lapT += dt; PV.dist += ms * dt; }
  if (PV.dist >= LAPLEN) { PV.dist -= LAPLEN; PV.last = PV.lapT; PV.best = PV.best ? Math.min(PV.best, PV.lapT) : PV.lapT; PV.lapT = 0; PV.lap = PV.lap >= PV.laps ? 1 : PV.lap + 1; }
}
function pvUI() {
  if (!PV.el) return; const q = s => PV.el.querySelector(s);
  ['w', 'a', 's', 'd', 'space', 'shift', 'ctrl'].forEach(k => q('[data-k="' + k + '"]').classList.toggle('on', !!PV.keys[k]));
  q('[data-r=spd]').textContent = Math.round(PV.kmh) + ' km/h';
  q('[data-r=drift]').textContent = Math.round(Math.abs(PV.drift)) + '°';
  q('[data-r=g]').textContent = PV.g.toFixed(1) + ' g';
  q('[data-r=lap]').textContent = PV.lap + ' / ' + PV.laps;
  q('[data-r=time]').textContent = fmtT(PV.lapT);
  q('[data-r=best]').textContent = PV.best ? fmtT(PV.best) : '-';
  q('[data-r=top]').textContent = Math.round(PV.top);
  q('[data-r=turn]').textContent = Math.round(Math.abs(PV.turn)) + '°/s';
  q('[data-b=auto]').classList.toggle('pri', PV.auto);
}
function pvStart() {
  if (PV.on) return; const main = document.querySelector('main'); if (!main) return;
  endTour(); closeMenus();
  Object.assign(PV, { on: true, keys: {}, kmh: 0, top: 0, turn: 0, drift: 0, g: 0, dist: 0, lap: 1, lapT: 0, best: 0, air: 0, at: 0 });
  sel = -1; document.body.classList.add('pxPVOn');
  const kc = (k, l) => E('kbd', { 'data-k': k }, l); const rd = (k, l) => E('div', {}, E('small', {}, l), E('b', { 'data-r': k }, '-'));
  const mk = (k, l) => { const e = kc(k, l); e.dataset.k = k; return e; };
  PV.el = E('div', { id: 'pxPV' },
    E('div', { cls: 'kb' }, E('span'), mk('w', 'W'), E('span'), mk('a', 'A'), mk('s', 'S'), mk('d', 'D')),
    E('div', { cls: 'mods' }, mk('space', 'Space'), mk('shift', 'Shift'), mk('ctrl', 'Ctrl')),
    E('div', { cls: 'rd' }, rd('spd', 'Speed'), rd('drift', 'Drift'), rd('g', 'G-force'), rd('turn', 'Turn'), rd('lap', 'Lap'), rd('time', 'Lap time'), rd('best', 'Best'), rd('top', 'Top km/h')),
    E('div', { cls: 'bt' },
      E('button', { cls: 'pxB sm', 'data-b': 'auto', on: { click: () => { PV.auto = !PV.auto; if (!PV.auto) PV.keys = {}; } } }, 'Auto drive'),
      E('button', { cls: 'pxB sm', on: { click: () => Object.assign(PV, { dist: 0, lap: 1, lapT: 0, best: 0, top: 0 }) } }, 'Reset lap'),
      E('button', { cls: 'pxB sm dan', html: IC.stop + 'Stop', on: { click: pvStop } })));
  
  const tag = E('div', { id: 'pxPVTag' }, E('i'), 'Live preview · W A S D to drive · Esc to stop');
  main.append(PV.el, tag);
  const b = document.getElementById('pxPrevBtn'); if (b) { b.innerHTML = IC.stop + 'Stop'; b.classList.add('pxOn'); }
  let t = performance.now();
  const loop = now => { if (!PV.on) return; const dt = Math.min(.05, (now - t) / 1000); t = now; pvStep(dt); pvUI(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
function pvStop() {
  if (!PV.on) return; PV.on = false; PV.auto = false; PV.keys = {};
  document.body.classList.remove('pxPVOn'); PV.el?.remove(); PV.el = null; document.getElementById('pxPVTag')?.remove();
  const b = document.getElementById('pxPrevBtn'); if (b) { b.innerHTML = IC.play + 'Preview'; b.classList.remove('pxOn'); }
}
window.pxPreview = () => (PV.on ? pvStop() : pvStart());
const KEYMAP = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd', Space: 'space', ShiftLeft: 'shift', ShiftRight: 'shift', ControlLeft: 'ctrl', ControlRight: 'ctrl' };
window.addEventListener('keydown', e => {
  if (!PV.on || typing(e) || modalOpen) return;
  if (e.key === 'Escape' || (e.key.toLowerCase() === 'p' && !e.ctrlKey && !e.metaKey)) { pvStop(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  const k = KEYMAP[e.code]; if (k) { if (PV.auto) { PV.auto = false; PV.keys = {}; } PV.keys[k] = true; if (k === 'space' && PV.air <= 0) PV.air = .55; }
  if (e.ctrlKey || e.metaKey ? !/^[rR]$/.test(e.key) : true) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
window.addEventListener('keyup', e => { if (!PV.on) return; const k = KEYMAP[e.code]; if (k) { PV.keys[k] = false; e.stopImmediatePropagation(); } }, true);
window.addEventListener('blur', () => { PV.keys = {}; });

// ---------------------------------------------------------------- 4/5. overlay: guide labels, multi-select, groups
const multi = new Set();
window.pxMulti = multi;
const ov = E('div', { id: 'pxOv' }); document.body.append(ov);
function cvMap() { const cv = document.getElementById('cv'); if (!cv) return null; const r = cv.getBoundingClientRect(); const k = r.width / cv.width || 1; return { r, k, x: x => r.left + (OX + x * Z) * k, y: y => r.top + (OY + y * Z) * k, s: s => s * Z * k }; }
let vCache = null, vT = 0;
const vals = () => { const n = performance.now(); if (!vCache || n - vT > 100) { try { vCache = demo(); } catch (e) { vCache = {}; } vT = n; } return vCache; };
const bx = e => { try { return box(e, vals()); } catch (er) { return { x: e.x || 0, y: e.y || 0, w: e.w || 10, h: e.h || 10 }; } };
function groups() { const m = M(), g = {}; (m.elements || []).forEach((e, i) => { if (e.group) (g[e.group] = g[e.group] || { name: e.groupName || 'Group', ids: [] }).ids.push(i); }); return g; }
function ovLoop() {
  requestAnimationFrame(ovLoop);
  let html = '';
  const mp = cvMap(); const main = document.querySelector('main');
  if (mp && main && !PV.on && main.getClientRects().length) {
    const m = M(), els = m.elements || [];
    for (const e of [...multi]) if (!els.includes(e)) multi.delete(e);
    multi.forEach(e => { const b = bx(e); html += `<div class="ms" style="left:${mp.x(b.x) - 2}px;top:${mp.y(b.y) - 2}px;width:${mp.s(b.w) + 4}px;height:${mp.s(b.h) + 4}px"></div>`; });
    const se = els[sel];
    if (se && se.group) {
      const ids = groups()[se.group]?.ids || []; if (ids.length > 1) {
        let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; ids.forEach(i => { const b = bx(els[i]); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.w); y2 = Math.max(y2, b.y + b.h); });
        html += `<div class="gb" style="left:${mp.x(x1) - 5}px;top:${mp.y(y1) - 5}px;width:${mp.s(x2 - x1) + 10}px;height:${mp.s(y2 - y1) + 10}px"><span>${esc(se.groupName || 'Group')}</span></div>`;
      }
    }
    if (typeof drag !== 'undefined' && drag && Array.isArray(guides) && guides.length) {
      const seen = new Set();
      guides.forEach(g => {
        if (g.x != null) { const lab = Math.abs(g.x - m.w / 2) < .6 ? 'Centre' : (g.x <= 1 || g.x >= m.w - 1) ? 'Edge' : 'Lines up'; const key = 'x' + g.x; if (seen.has(key)) return; seen.add(key); html += `<div class="gl" style="left:${mp.x(g.x)}px;top:${Math.max(mp.r.top + 12, mp.y(0) - 12)}px">${lab}</div>`; }
        if (g.y != null) { const lab = Math.abs(g.y - m.h / 2) < .6 ? 'Middle' : (g.y <= 1 || g.y >= m.h - 1) ? 'Edge' : 'Lines up'; const key = 'y' + g.y; if (seen.has(key)) return; seen.add(key); html += `<div class="gl" style="left:${Math.max(mp.r.left + 30, mp.x(0) - 30)}px;top:${mp.y(g.y)}px">${lab}</div>`; }
      });
    }
    if (typeof drag !== 'undefined' && drag && drag.mode === 'move' && se) {
      const a = bx(se); let best = null;
      els.forEach(o => { if (o === se || o.hidden) return; const b = bx(o);
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox > 0) { const gp = b.y >= a.y + a.h ? b.y - (a.y + a.h) : a.y >= b.y + b.h ? a.y - (b.y + b.h) : -1; if (gp >= 0 && gp <= 16 && (!best || gp < best.g)) best = { g: gp, x: Math.max(a.x, b.x) + ox / 2, y: b.y >= a.y + a.h ? a.y + a.h + gp / 2 : b.y + b.h + gp / 2 }; }
        if (oy > 0) { const gp = b.x >= a.x + a.w ? b.x - (a.x + a.w) : a.x >= b.x + b.w ? a.x - (b.x + b.w) : -1; if (gp >= 0 && gp <= 16 && (!best || gp < best.g)) best = { g: gp, y: Math.max(a.y, b.y) + oy / 2, x: b.x >= a.x + a.w ? a.x + a.w + gp / 2 : b.x + b.w + gp / 2 }; }
      });
      if (best) html += `<div class="gl gap" style="left:${mp.x(best.x)}px;top:${mp.y(best.y)}px">${Math.round(best.g)} px</div>`;
    }
  }
  if (ov.innerHTML !== html) ov.innerHTML = html;
}
requestAnimationFrame(ovLoop);

// moving groups / multi together (mouse)
let mv = null;
function partners(e) { const els = M().elements || []; const set = new Set(); if (multi.has(e)) multi.forEach(o => set.add(o)); if (e.group) els.forEach(o => { if (o.group === e.group) set.add(o); }); set.delete(e); return [...set].filter(o => !o.locked); }
function hitAt(ev) { const mp = cvMap(); if (!mp) return -1; const els = M().elements || []; const x = (ev.clientX - mp.r.left) / mp.k, y = (ev.clientY - mp.r.top) / mp.k; const mx = (x - OX) / Z, my = (y - OY) / Z; for (let i = els.length - 1; i >= 0; i--) { const e = els[i]; if (e.hidden) continue; const b = bx(e); if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return i; } return -1; }
function hook() {
  const cv = document.getElementById('cv'); if (!cv || cv.pxHooked) return; cv.pxHooked = true;
  cv.addEventListener('mousedown', ev => {
    if (ev.button !== 0 || !ev.shiftKey) return;
    const i = hitAt(ev); if (i < 0) return;
    const els = M().elements, e = els[i];
    if (els[sel] && els[sel] !== e) multi.add(els[sel]);
    if (multi.has(e)) multi.delete(e); else multi.add(e);
    sel = multi.size ? els.indexOf([...multi].pop()) : -1;
    ev.preventDefault(); ev.stopImmediatePropagation(); try { renderAll(); } catch (er) { }
  }, true);
  cv.addEventListener('mousedown', ev => {
    if (ev.shiftKey) return; const els = M().elements || [], e = els[sel];
    if (!ev.shiftKey && e && !multi.has(e)) multi.clear();
    if (typeof drag !== 'undefined' && drag && drag.mode === 'move' && e) { const ps = partners(e); mv = ps.length ? { e, ps, x: e.x, y: e.y } : null; } else mv = null;
  });
}
window.addEventListener('mousemove', () => { if (!mv) return; if (typeof drag === 'undefined' || !drag) { mv = null; return; } const dx = mv.e.x - mv.x, dy = mv.e.y - mv.y; if (dx || dy) { mv.ps.forEach(o => { o.x += dx; o.y += dy; }); mv.x = mv.e.x; mv.y = mv.e.y; } });
window.addEventListener('mouseup', () => { if (mv) { mv = null; try { save(); commit(); } catch (e) { } } });
// keyboard nudge with group
let kb = null;
window.addEventListener('keydown', e => { kb = null; if (typing(e) || PV.on) return; if (/^Arrow/.test(e.key) && !e.ctrlKey) { const el = (M().elements || [])[sel]; if (el) kb = { el, x: el.x, y: el.y }; } }, true);
window.addEventListener('keydown', e => { if (!kb) return; const { el } = kb; const dx = el.x - kb.x, dy = el.y - kb.y; kb = null; if (!dx && !dy) return; partners(el).forEach(o => { o.x += dx; o.y += dy; }); try { save(); } catch (er) { } });

function selection() { const els = M().elements || []; const s = new Set(multi); if (els[sel]) s.add(els[sel]); return [...s]; }
function doGroup() {
  const s = selection(); if (s.length < 2) { toast('Shift-click two or more parts, then press Ctrl+G'); return; }
  const n = Object.keys(groups()).length + 1, id = 'g' + Date.now().toString(36);
  s.forEach(e => { e.group = id; e.groupName = 'Group ' + n; }); multi.clear(); changed(true); toast(`Grouped ${s.length} parts`);
}
function doUngroup() {
  const els = M().elements || []; const e = els[sel]; const s = selection(); const ids = new Set(s.map(o => o.group).filter(Boolean)); if (!ids.size) { toast('That part is not in a group'); return; }
  els.forEach(o => { if (ids.has(o.group)) { delete o.group; delete o.groupName; } }); changed(true); toast('Ungrouped');
}
function doLock() { const s = selection(); if (!s.length) return; const to = !s.every(e => e.locked); s.forEach(e => { e.locked = to; }); changed(true); toast(to ? 'Locked' : 'Unlocked'); }
window.pxGroup = doGroup; window.pxUngroup = doUngroup;

// layers panel decoration
let decor = false;
function decorateLayers() {
  const box = document.getElementById('stLayers'); if (!box || decor) return; decor = true;
  try {
    const els = M().elements || []; const rows = [...box.querySelectorAll('.ly')];
    box.querySelectorAll('.pxGH').forEach(n => n.remove());
    rows.forEach((r, ri) => {
      const i = r.dataset.ei != null ? +r.dataset.ei : els.length - 1 - ri; r.dataset.ei = i; const e = els[i]; if (!e) return;
      r.querySelectorAll('.tg').forEach(t => { const tt = (t.title || '') + ' ' + t.textContent; let ic = null;
        if (/lock|🔒|🔓/i.test(tt)) ic = e.locked ? IC.lock : IC.unlock; else if (/hid|show|eye|👁|🙈/i.test(tt)) ic = e.hidden ? IC.eyeoff : IC.eye;
        if (ic && t.dataset.px !== ic.length + (e.locked ? 'l' : '') + (e.hidden ? 'h' : '')) { t.innerHTML = ic; t.dataset.px = ic.length + (e.locked ? 'l' : '') + (e.hidden ? 'h' : ''); } });
      r.classList.toggle('pxMS', multi.has(e)); r.classList.toggle('pxInG', !!e.group);
    });
    const g = groups();
    Object.keys(g).forEach(id => {
      const mem = rows.filter(r => els[+r.dataset.ei] && els[+r.dataset.ei].group === id); if (!mem.length) return;
      const h = E('div', { cls: 'pxGH', title: 'Click to select the whole group', html: IC.group, on: { click: () => { multi.clear(); g[id].ids.forEach(i => multi.add(els[i])); sel = g[id].ids[g[id].ids.length - 1]; renderAll(); } } }, g[id].name, E('small', {}, g[id].ids.length + ' parts'));
      mem[0].before(h); let prev = h; mem.forEach(r => { prev.after(r); prev = r; });
    });
  } catch (er) { }
  layObs.takeRecords(); decor = false;
}
let layQ = false;
const layObs = new MutationObserver(recs => { if (decor || layQ) return; if (!recs.some(r => r.target.closest && r.target.closest('#stLayers') || r.target.id === 'stLayers')) return; layQ = true; requestAnimationFrame(() => { layQ = false; decorateLayers(); }); });
layObs.observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', ev => {
  const r = ev.target.closest && ev.target.closest('#stLayers .ly'); if (!r || !ev.shiftKey || ev.target.closest('.tg')) return;
  const els = M().elements, e = els[+r.dataset.ei]; if (!e) return;
  if (els[sel] && els[sel] !== e) multi.add(els[sel]); multi.has(e) ? multi.delete(e) : multi.add(e);
  ev.preventDefault(); ev.stopImmediatePropagation(); sel = els.indexOf(e); renderAll();
}, true);

// ---------------------------------------------------------------- 6. ask AI about this part
function closeMenus() { try { uxClose(); } catch (e) { } document.getElementById('pxAsk')?.remove(); }
if (typeof uxPartMenu === 'function') {
  const _pm = uxPartMenu;
  uxPartMenu = function (i, cx, cy) {
    const r = _pm.apply(this, arguments);
    try {
      const menus = document.querySelectorAll('.ctxm'); const mnu = menus[menus.length - 1];
      if (mnu && !mnu.querySelector('.pxAskMi')) {
        const it = mi(IC.spark, 'Ask AI about this part', () => { uxClose(); askAI(i, cx, cy); }, 'Ctrl I');
        it.classList.add('pxAskMi'); const ic = it.querySelector('svg'); if (ic) ic.style.color = 'var(--ui,#008b8b)';
        const extra = [it];
        const e = M().elements[i];
        extra.push(mi(IC.group, e && e.group ? 'Ungroup' : 'Group with selected', () => { uxClose(); if (e && e.group) { sel = i; doUngroup(); } else { multi.add(e); doGroup(); } }, e && e.group ? 'Ctrl Shift G' : 'Ctrl G'));
        let sp; try { sp = sep(); } catch (er) { sp = E('div', { style: 'height:1px;margin:4px 6px;background:var(--line,#1f3a3f)' }); }
        mnu.prepend(...extra, sp);
        const rr = mnu.getBoundingClientRect(); if (rr.bottom > innerHeight - 8) mnu.style.top = Math.max(8, innerHeight - rr.height - 8) + 'px';
      }
    } catch (er) { }
    return r;
  };
}
function askAI(i, cx, cy) {
  closeMenus(); const e = M().elements[i]; if (!e) return; sel = i;
  let lab = ''; try { lab = elLabel(e); } catch (er) { lab = e.type || 'part'; }
  const ta = E('textarea', { placeholder: 'What should change? e.g. make it glow red above 120 km/h' });
  const go = () => { const t = ta.value.trim(); if (!t) { ta.focus(); return; } p.remove(); askSend(i, t); };
  ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); go(); } if (ev.key === 'Escape') p.remove(); ev.stopPropagation(); });
  const sug = ['Make it bigger', 'Change the colour to match my theme', 'Add a smooth fade in', 'Turn red above 120 km/h', 'Add a shadow'];
  const p = E('div', { id: 'pxAsk' },
    E('div', { cls: 'hd', html: IC.spark }, 'Ask AI about ', E('span', { cls: 'chip' }, lab)),
    ta, E('div', { cls: 'sg' }, sug.map(s => E('button', { on: { click: () => { ta.value = s; ta.focus(); } } }, s))),
    E('div', { cls: 'ft' }, E('small', {}, 'Only this part will change'), E('button', { cls: 'pxB gh sm', on: { click: () => p.remove() } }, 'Cancel'), E('button', { cls: 'pxB pri sm', html: IC.spark, on: { click: go } }, 'Ask')));
  document.body.append(p);
  const W = innerWidth, H = innerHeight; const x = cx == null ? W / 2 - 160 : cx, y = cy == null ? H / 3 : cy;
  p.style.left = Math.max(10, Math.min(W - 330, x)) + 'px'; p.style.top = Math.max(10, Math.min(H - p.offsetHeight - 10, y)) + 'px';
  setTimeout(() => ta.focus(), 20);
  setTimeout(() => document.addEventListener('mousedown', function off(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('mousedown', off, true); } }, true), 0);
}
function askSend(i, t) {
  const e = M().elements[i]; let lab = ''; try { lab = elLabel(e); } catch (er) { lab = e.type; }
  const prompt = `Change ONLY elements[${i}] of the current module (the ${e.type || 'part'} "${lab}"). Keep every other part exactly as it is.\nRequest: ${t}`;
  try { dashTab('ai'); } catch (er) { }
  if (typeof aiAsk === 'function') aiAsk(prompt, `${t}  (about: ${lab})`); else toast('Open the AI coder to ask');
}
window.pxAskAI = askAI;

// ---------------------------------------------------------------- 7. AI before/after card
window.pxBefore = async function (tgt) {
  const keepSel = sel; sel = -1; await frames(2);
  const b = { p: JSON.stringify(P), cur, n: (P.modules || []).length, target: tgt, shot: shot(), name: (M() || {}).name };
  sel = keepSel; return b;
};
const PROPS = { x: 'x', y: 'y', w: 'width', h: 'height', text: 'text', color: 'colour', col: 'colour', colour: 'colour', scale: 'size', size: 'size', alpha: 'opacity', opacity: 'opacity', bold: 'bold', shadow: 'shadow', align: 'align', label: 'label', value: 'value', var: 'value', max: 'max', min: 'min', bg: 'background', glow: 'glow', anim: 'animation', rules: 'rules', show: 'show when', hidden: 'hidden', locked: 'locked', raw: 'Lua code', name: 'name', lit: 'key', img: 'image', src: 'image', radius: 'corners', fill: 'fill', border: 'border' };
const short = v => { if (v === undefined || v === null || v === '') return '(none)'; if (typeof v === 'object') return '…'; const s = String(v); return s.length > 22 ? s.slice(0, 20) + '…' : s; };
function diffMods(a, b) {
  const out = []; if (!a) { out.push(['a', 'Added module', b.name || 'new module']); return out; }
  ['name', 'w', 'h', 'x', 'y', 'raw'].forEach(k => { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) out.push(['c', 'Module ' + (PROPS[k] || k), k === 'raw' ? 'rewritten' : short(a[k]) + ' → ' + short(b[k])]); });
  const ea = a.elements || [], eb = b.elements || []; const L = e => { try { return elLabel(e); } catch (er) { return e.type || 'part'; } };
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) {
    const x = ea[i], y = eb[i];
    if (!x) { out.push(['a', 'Added', `${y.type || 'part'} "${short(L(y))}"`]); continue; }
    if (!y) { out.push(['r', 'Removed', `${x.type || 'part'} "${short(L(x))}"`]); continue; }
    const ks = [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
    if (!ks.length) continue;
    const nm = short(L(y)); const parts = ks.slice(0, 3).map(k => typeof x[k] === 'object' || typeof y[k] === 'object' ? (PROPS[k] || k) + ' changed' : `${PROPS[k] || k} ${short(x[k])} → ${short(y[k])}`);
    out.push(['c', nm, parts.join(', ') + (ks.length > 3 ? ` +${ks.length - 3} more` : '')]);
  }
  return out;
}
window.pxEditCard = async function (host, before, say, req) {
  if (!before) return; await frames(2);
  const afterP = JSON.stringify(P); if (afterP === before.p) return;
  const bp = JSON.parse(before.p); const added = (P.modules || []).length > before.n;
  const amod = M(), bmod = added ? null : bp.modules[cur] || bp.modules[before.cur];
  const after = shot();
  const ch = diffMods(bmod, amod);
  snap('Before AI edit', req || 'AI coder', before.p, 'ai', before.shot);
  snap('AI edit', (say || req || 'AI coder').slice(0, 120), afterP, 'ai', shot(200, 90, 'image/jpeg'));
  const list = E('ul', {}, ch.slice(0, 6).map(([c, a, b]) => E('li', { cls: c }, E('i', {}, c === 'a' ? '+' : c === 'r' ? '−' : '~'), E('span', {}, E('b', {}, a), ' ' + b))), ch.length > 6 ? E('li', {}, E('i'), E('span', {}, `and ${ch.length - 6} more`)) : null);
  let state = 'after';
  const ub = E('button', { cls: 'pxB sm', html: IC.undo + 'Undo this edit' });
  const kb2 = E('button', { cls: 'pxB gh sm', html: IC.check + 'Keep' });
  const note = E('span', { cls: 'note' });
  ub.onclick = () => {
    const np = JSON.parse(JSON.stringify(P)); const src = JSON.parse(state === 'after' ? before.p : afterP);
    if (state === 'after') { if (added) { np.modules.splice(np.modules.length - 1, 1); } else { np.modules[cur] = src.modules[cur] || src.modules[before.cur]; } }
    else { if (added) np.modules.push(src.modules[src.modules.length - 1]); else np.modules[cur] = src.modules[cur]; }
    const keep = cur; P = fixProject(np); cur = Math.min(added && state === 'after' ? before.cur : keep, P.modules.length - 1); sel = -1; save(); commit(); renderAll();
    state = state === 'after' ? 'before' : 'after';
    ub.innerHTML = state === 'after' ? IC.undo + 'Undo this edit' : IC.undo + 'Redo edit'; note.textContent = state === 'before' ? 'Edit undone' : '';
  };
  kb2.onclick = () => { ub.remove(); kb2.remove(); note.textContent = 'Kept. You can still go back in Version history.'; };
  const card = E('div', { cls: 'pxEd' },
    E('div', { cls: 'ba' }, E('div', {}, E('small', {}, 'Before'), E('img', { src: before.shot || '' })), E('div', {}, E('small', {}, 'After'), E('img', { src: after || '' }))),
    ch.length ? list : null, E('div', { cls: 'ft' }, ub, kb2, note));
  host.append(card);
  try { card.scrollIntoView({ block: 'nearest' }); } catch (e) { }
};

// ---------------------------------------------------------------- 8. version history
const VK = 'pbh-versions';
const vload = () => { try { return JSON.parse(ls.getItem(VK)) || []; } catch (e) { return []; } };
function vstore(list) {
  while (list.length > 40) list.shift();
  for (let tries = 0; tries < 60; tries++) {
    try { const s = JSON.stringify(list); if (s.length > 3.2e6) throw 0; ls.setItem(VK, s); return; }
    catch (e) { const i = list.findIndex(v => v.kind !== 'man'); list.splice(i >= 0 ? i : 0, 1); if (!list.length) return; }
  }
}
function snap(label, desc, data, kind = 'auto', thumb) {
  const list = vload(); const d = data || JSON.stringify(P);
  if (list.length && list[list.length - 1].data === d && kind !== 'man') return;
  let th = thumb || ''; if (!th && !data) th = shot(200, 90, 'image/jpeg');
  if (th && th.length > 60000) th = '';
  list.push({ t: Date.now(), label, desc: desc || '', data: d, thumb: th, kind });
  vstore(list); if (document.body.classList.contains('pxHistOn')) renderHist();
}
window.pxSnap = snap;
let lastAuto = JSON.stringify(P);
setInterval(() => { const d = JSON.stringify(P); if (d !== lastAuto) { lastAuto = d; const n = (P.modules || []).length; snap('Autosave', `${n} module${n === 1 ? '' : 's'} · editing ${(M() || {}).name || 'module'}`); } }, 5 * 60 * 1000);
let openV = -1;
function renderHist() {
  const h = document.getElementById('pxHist'); if (!h) return; const ls2 = h.querySelector('.ls'); ls2.innerHTML = '';
  const list = vload(); const n = (P.modules || []).length;
  ls2.append(E('div', { cls: 'day' }, 'Now'), E('div', { cls: 'v now' }, E('b', {}, 'Current version'), E('small', {}, `${n} module${n === 1 ? '' : 's'} · ${savedAt || ls.getItem('pbh-saved-at') ? 'saved ' + ago(+ls.getItem('pbh-saved-at')) : 'unsaved'}`)));
  if (!list.length) { ls2.append(E('div', { cls: 'empty' }, 'No versions yet. One is saved every 5 minutes while you work, and before and after every AI edit.')); return; }
  let day = '';
  list.map((v, i) => [v, i]).reverse().forEach(([v, i]) => {
    const d = new Date(v.t).toDateString(); const dl = d === new Date().toDateString() ? 'Today' : d === new Date(Date.now() - 864e5).toDateString() ? 'Yesterday' : new Date(v.t).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
    if (dl !== day) { day = dl; ls2.append(E('div', { cls: 'day' }, dl)); }
    const row = E('div', { cls: 'v ' + (v.kind === 'ai' ? 'ai' : v.kind === 'man' ? 'man' : '') + (openV === i ? ' open' : ''), on: { click: ev => { if (ev.target.closest('button')) return; openV = openV === i ? -1 : i; renderHist(); } } },
      E('b', {}, v.label), E('small', {}, new Date(v.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), v.desc ? E('div', { cls: 'ds' }, v.desc) : null);
    if (openV === i) {
      if (v.thumb) row.append(E('img', { src: v.thumb }));
      row.append(E('div', { cls: 'bt' },
        E('button', { cls: 'pxB pri sm', html: IC.undo, on: { click: () => { snap('Before restoring', `Your work before going back to "${v.label}"`, null, 'man'); const keep = cur; P = fixProject(JSON.parse(v.data)); cur = Math.min(keep, P.modules.length - 1); sel = -1; multi.clear(); save(); commit(); renderAll(); openV = -1; renderHist(); toast('Restored ' + v.label + ' · ' + when(v.t)); } } }, 'Restore this'),
        E('button', { cls: 'pxB gh sm dan', on: { click: () => { const l = vload(); l.splice(i, 1); vstore(l); openV = -1; renderHist(); } } }, 'Delete')));
    }
    ls2.append(row);
  });
}
function histPanel() {
  if (document.getElementById('pxHist')) return;
  const inp = E('input', { placeholder: 'Name this version (optional)', on: { keydown: e => { e.stopPropagation(); if (e.key === 'Enter') saveV(); } } });
  const saveV = () => { snap(inp.value.trim() || 'Saved by you', 'Saved by you', null, 'man'); inp.value = ''; toast('Version saved'); };
  document.body.append(E('div', { id: 'pxHist' },
    E('div', { cls: 'hd' }, E('h3', {}, 'Version history'), E('p', {}, 'Saved every 5 minutes, and before and after every AI edit.'),
      E('div', { cls: 'nm' }, inp, E('button', { cls: 'pxB pri sm', on: { click: saveV } }, 'Save a version'))),
    E('div', { cls: 'ls' })));
  const rail = document.getElementById('dRail');
  if (rail && !document.getElementById('pxRailH')) {
    const proto = rail.querySelector('button');
    const b = E('button', { id: 'pxRailH', title: 'Version history', cls: proto ? proto.className.replace(/\b(on|act|active|sel)\b/g, '').trim() : '', html: IC.clock, on: { click: e => { e.stopPropagation(); toggleHist(); } } });
    if (proto) { const lab = proto.querySelector('span,small,em'); if (lab) b.append(E(lab.tagName.toLowerCase(), { cls: lab.className }, 'History')); }
    rail.append(b);
    
  }
}
function toggleHist(on) {
  const b = document.body; on = on == null ? !b.classList.contains('pxHistOn') : on;
  b.classList.toggle('pxHistOn', on); document.getElementById('pxRailH')?.classList.toggle('on', on);
  const rail = document.getElementById('dRail');
  if (on) { b.classList.remove('dPanelOff'); rail?.querySelectorAll('button').forEach(x => { if (x.id !== 'pxRailH' && x.classList.contains('on')) { x.dataset.pxWasOn = '1'; x.classList.remove('on'); } }); renderHist(); }
  else rail?.querySelectorAll('button[data-px-was-on]').forEach(x => { delete x.dataset.pxWasOn; if (!rail.querySelector('button.on')) x.classList.add('on'); });
}
window.pxHistory = toggleHist;
document.addEventListener('pointerdown', e => { const t = e.target.closest && e.target.closest('#dRail button'); if (t && t.id !== 'pxRailH' && document.body.classList.contains('pxHistOn')) toggleHist(false); }, true);

// ---------------------------------------------------------------- 9. export modal + pack icon
function drawIcon(c, S) {
  const g = c.getContext('2d'); c.width = c.height = S; g.imageSmoothingEnabled = false;
  g.fillStyle = '#0d1517'; g.fillRect(0, 0, S, S);
  const col = uiCol(); const u = Math.max(1, Math.floor(S / 11));
  let ch = (packName().match(/[A-Za-z0-9]/) || ['P'])[0].toUpperCase();
  try {
    const w = mcWidth(ch) * u; const gw = w - u; const x = Math.round((S - gw) / 2), y = Math.round((S - 7 * u) / 2);
    mcRun(g, ch, x + u, y + u, u, shade(col, -.55), false);
    mcRun(g, ch, x, y, u, col, false);
  } catch (e) { g.fillStyle = col; g.font = `bold ${S * .6}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, S / 2, S / 2); }
  return c;
}
function shade(hex, k) { const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return '#003333'; const n = parseInt(m[1], 16); const f = c => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); }
function mcPreview(c) {
  const W = 360, H = 44; c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const ic = drawIcon(E('canvas'), 64); g.drawImage(ic, 4, 4, 36, 36);
  try { const nm = packName(), ds = packDesc(); mcRun(g, nm.slice(0, 40), 48, 6, 1.5, '#ffffff', false); const ln = ds.match(/.{1,46}(\s|$)|.{1,46}/g) || ['']; ln.slice(0, 2).forEach((l, i) => mcRun(g, l.trim(), 48, 20 + i * 11, 1.5, '#a8a8a8', false)); }
  catch (e) { g.fillStyle = '#fff'; g.font = '13px monospace'; g.fillText(packName(), 48, 18); g.fillStyle = '#aaa'; g.fillText(packDesc(), 48, 34); }
}
const _dl = typeof downloadPack === 'function' ? downloadPack : null;
let exporting = false;
function openExport() {
  pvStop();
  modal((b, close) => {
    const ic = E('canvas', { cls: 'ic', title: 'pack.png' }); const mc = E('canvas');
    const nm = E('input', { cls: 't', value: packName(), maxLength: 60, autofocus: true }); const ds = E('textarea', { cls: 't', value: packDesc(), maxLength: 140 });
    const upd = () => { P.packName = nm.value.trim(); P.packDesc = ds.value; drawIcon(ic, 128); mcPreview(mc); };
    [nm, ds].forEach(x => { x.addEventListener('input', upd); x.addEventListener('keydown', e => e.stopPropagation()); });
    b.append(E('h3', {}, 'Export resource pack'), E('p', { cls: 'sub' }, 'Drop the zip into your resourcepacks folder and turn it on in Minecraft.'),
      E('div', { cls: 'pxEx' }, E('div', {}, ic, E('div', { cls: 'hint' }, 'Pack icon uses your theme colour')),
        E('div', {}, E('label', { cls: 'f', style: 'margin-top:0' }, 'Pack name'), nm, E('label', { cls: 'f' }, 'Description'), ds)),
      E('div', { cls: 'pxMcL' }, 'How it looks in Minecraft'), E('div', { cls: 'pxMc' }, mc),
      E('div', { cls: 'ft' }, E('button', { cls: 'pxB gh', html: IC.upload, on: { click: () => { close(); pickImport(); } } }, 'Import a pack…'), E('span', { cls: 'sp' }),
        E('button', { cls: 'pxB gh', on: { click: close } }, 'Cancel'),
        E('button', { cls: 'pxB pri', on: { click: () => { upd(); try { save(); } catch (e) { } exporting = true; try { _dl && _dl(); } finally { exporting = false; } close(); toast('Pack downloaded'); } } }, 'Download .zip')));
    upd();
  }, { width: 540 });
}
if (_dl) downloadPack = openExport;
window.pxExport = openExport;
const te = new TextEncoder();
if (typeof zip === 'function') {
  const _zip = zip;
  zip = function (files) {
    if (exporting && Array.isArray(files) && files.some(f => /(^|\/)pack\.mcmeta$/.test(f.name))) {
      files = files.map(f => {
        if (!/(^|\/)pack\.mcmeta$/.test(f.name)) return f;
        try { const txt = typeof f.data === 'string' ? f.data : new TextDecoder().decode(f.data); const j = JSON.parse(txt); j.pack.description = packDesc(); const out = JSON.stringify(j, null, 2); return { ...f, data: typeof f.data === 'string' ? out : te.encode(out) }; } catch (e) { return f; }
      });
      const strData = typeof files[0].data === 'string';
      if (!files.some(f => f.name === 'pack.png')) {
        const b64 = drawIcon(E('canvas'), 128).toDataURL('image/png').split(',')[1]; const bin = atob(b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        files.push({ name: 'pack.png', data: u8 });
      }
      if (!files.some(f => /part1cle_project\.json$/.test(f.name))) { const pj = JSON.stringify(P); files.push({ name: 'part1cle_project.json', data: strData ? pj : te.encode(pj) }); }
    }
    return _zip.call(this, files);
  };
}

// ---------------------------------------------------------------- 10. import pack (.zip)
async function unzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf); let eo = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
  if (eo < 0) throw new Error('Not a zip file');
  const cnt = dv.getUint16(eo + 10, true); let p = dv.getUint32(eo + 16, true); const out = [];
  for (let n = 0; n < cnt; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    if (name.endsWith('/')) continue;
    const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true); const raw = u8.subarray(ds, ds + cs);
    out.push({ name, meth, raw });
  }
  const read = async f => { if (f.meth === 0) return f.raw; if (f.meth === 8) { const s = new Blob([f.raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); } throw new Error('Unsupported zip compression'); };
  return { list: out, text: async f => new TextDecoder().decode(await read(f)) };
}
async function importZip(file) {
  try {
    const z = await unzip(await file.arrayBuffer());
    let proj = null, name = file.name.replace(/\.zip$/i, '');
    const pj = z.list.find(f => /(^|\/)part1cle_project\.json$/.test(f.name));
    if (pj) proj = JSON.parse(await z.text(pj));
    else {
      const luas = z.list.filter(f => /\.lua$/i.test(f.name)); if (!luas.length) throw new Error('No HUD modules found in this pack');
      const folder = (luas[0].name.match(/bb_boat_hud_modules\/([^/]+)\//) || [])[1];
      proj = JSON.parse(JSON.stringify(P)); proj.modules = [];
      for (const f of luas) proj.modules.push({ name: f.name.split('/').pop().replace(/\.lua$/i, ''), raw: await z.text(f), elements: [] });
      if (folder) proj.folder = folder;
      const mm = z.list.find(f => /^pack\.mcmeta$/.test(f.name)); if (mm) try { const d = JSON.parse(await z.text(mm)).pack.description; if (typeof d === 'string') proj.packDesc = d; } catch (e) { }
      proj.packName = name;
    }
    confirmImport(proj, proj.packName || name);
  } catch (e) { toast('Could not open that pack: ' + (e.message || e)); }
}
function confirmImport(proj, name) {
  const n = (proj.modules || []).length;
  modal((b, close) => {
    b.append(E('h3', {}, 'Import this pack?'), E('p', { cls: 'sub' }, 'It replaces what you have open now. Your current work is kept in Version history.'),
      E('div', { cls: 'pxCard' }, E('div', { cls: 'ic', html: IC.folder }), E('div', {}, E('b', {}, name), E('span', {}, `${n} module${n === 1 ? '' : 's'}`))),
      E('div', { cls: 'ft' }, E('button', { cls: 'pxB gh', on: { click: close } }, 'Cancel'),
        E('button', { cls: 'pxB pri', autofocus: true, on: { click: () => { snap('Before import', `Your work before importing "${name}"`, null, 'man'); try { setProject(proj); toast(`Imported ${name}`); } catch (e) { toast('That pack could not be loaded'); } close(); } } }, 'Import')));
  }, { width: 420 });
}
if (typeof openFile === 'function') {
  const _of = openFile;
  openFile = function (f) {
    if (!f) return; if (/\.zip$/i.test(f.name)) return importZip(f);
    if (/\.json$/i.test(f.name)) { const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (!j.modules) throw 0; confirmImport(j, j.packName || f.name.replace(/\.json$/i, '')); } catch (e) { _of.call(this, f); } }; r.readAsText(f); return; }
    return _of.apply(this, arguments);
  };
}
function pickImport() { const i = E('input', { type: 'file', accept: '.zip,.json', on: { change: () => i.files[0] && openFile(i.files[0]) } }); i.click(); }
window.pxImport = pickImport;
const drop = E('div', { id: 'pxDrop' }, E('div', { html: IC.upload }, E('b', {}, 'Drop to import'), E('span', {}, 'A resource pack .zip or a project .json')));
document.body.append(drop);
let dragN = 0;
const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
window.addEventListener('dragenter', e => { if (hasFiles(e)) { dragN++; drop.classList.add('on'); } });
window.addEventListener('dragleave', e => { if (hasFiles(e)) { dragN = Math.max(0, dragN - 1); if (!dragN) drop.classList.remove('on'); } });
window.addEventListener('drop', () => { dragN = 0; drop.classList.remove('on'); }, true);
window.addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });

// ---------------------------------------------------------------- 11. shortcuts sheet
const K = (...k) => k.map(x => E('kbd', {}, x));
function shortcuts() {
  const row = (l, ...k) => E('div', { cls: 'r' }, E('span', {}, l), E('div', {}, K(...k)));
  modal((b, close) => {
    b.append(E('h3', {}, 'Keyboard shortcuts'), E('p', { cls: 'sub' }, 'Press ? any time to see these.'),
      E('div', { cls: 'pxKs' },
        E('div', {}, E('h5', {}, 'Editing'), row('Undo', 'Ctrl', 'Z'), row('Redo', 'Ctrl', 'Y'), row('Copy / paste part', 'Ctrl', 'C / V'), row('Duplicate', 'Ctrl', 'D'), row('Copy style', 'Ctrl', 'Alt', 'C'), row('Delete part', 'Del'), row('Nudge 1 px', '←↑→↓'), row('Nudge 5 px', 'Shift', '←↑→↓'), row('Deselect', 'Esc')),
        E('div', {}, E('h5', {}, 'Tools'), row('Select several', 'Shift', 'Click'), row('Group', 'Ctrl', 'G'), row('Ungroup', 'Ctrl', 'Shift', 'G'), row('Lock / unlock', 'Ctrl', 'L'), row('Live preview', 'P'), row('AI coder', 'Ctrl', 'I'), row('Export pack', 'Ctrl', 'E'), row('Save a version', 'Ctrl', 'S'), row('Version history', 'H'))),
      E('div', { cls: 'ft' }, E('button', { cls: 'pxB gh', on: { click: () => { close(); tour(0); } } }, 'Take the tour again'), E('span', { cls: 'sp' }), E('button', { cls: 'pxB pri', on: { click: close } }, 'Done')));
  }, { width: 640 });
}
window.pxShortcuts = shortcuts;
window.addEventListener('keydown', e => {
  if (typing(e) || PV.on || modalOpen || document.getElementById('pxAsk')) return;
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  let hit = true;
  if (e.key === '?' && !c) shortcuts();
  else if (k === 'p' && !c && !e.altKey) pvStart();
  else if (k === 'h' && !c && !e.altKey) toggleHist();
  else if (c && k === 'g' && e.shiftKey) doUngroup();
  else if (c && k === 'g') doGroup();
  else if (c && k === 'l') doLock();
  else if (c && k === 'i') { const els = M().elements || []; if (els[sel]) { const mp = cvMap(), b = bx(els[sel]); askAI(sel, mp ? mp.x(b.x + b.w) + 12 : null, mp ? mp.y(b.y) : null); } else { try { dashTab('ai'); } catch (er) { } } }
  else if (c && k === 'e') openExport();
  else if (c && k === 's') { snap('Saved by you', 'Saved by you', null, 'man'); toast('Version saved'); }
  else if (e.key === 'Escape' && multi.size) { multi.clear(); hit = false; }
  else hit = false;
  if (hit) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);

// ---------------------------------------------------------------- 12. small screens
function mobile() {
  if (innerWidth >= 900 || sessionStorage.getItem('pbh-mobile-ok')) return false;
  const cp = E('button', { cls: 'pxB pri', on: { click: async () => { try { await navigator.clipboard.writeText(location.href); cp.textContent = 'Link copied'; } catch (e) { cp.textContent = location.href; } } } }, 'Copy link to open later');
  document.body.append(E('div', { id: 'pxMob' }, E('div', { cls: 'in' }, E('div', { cls: 'ic', html: IC.monitor }), E('h2', {}, 'Best on a computer'),
    E('p', {}, 'The HUD editor needs a mouse and a bigger screen. Open this link on your PC or Mac to keep building.'), cp,
    E('button', { cls: 'pxB gh', on: { click: () => { sessionStorage.setItem('pbh-mobile-ok', '1'); document.getElementById('pxMob').remove(); } } }, 'Open anyway'))));
  return true;
}

// ---------------------------------------------------------------- top bar + startup
function topBar() {
  const top = document.getElementById('top'); if (!top || document.getElementById('pxPrevBtn')) return;
  const ex = exportBtn();
  const b = E('button', { id: 'pxPrevBtn', title: 'Live preview: drive with W A S D (P)', html: IC.play + 'Preview', on: { click: () => window.pxPreview() } });
  if (ex) { b.className = ex.className.replace(/\b(pri|primary|acc|on)\b/g, '').trim(); ex.before(b); } else top.append(b);
  const imp = document.getElementById('imp'); if (imp) imp.accept = '.json,.zip';
}
function start() {
  try { topBar(); savedPill(); histPanel(); hook(); } catch (e) { console.warn(e); }
  if (mobile()) return;
  const shown = restorePrompt();
  if (!shown && !hadSaved && !ls.getItem('pbh-tour-done')) setTimeout(() => tour(0), 700);
}
if (document.readyState === 'complete') setTimeout(start, 50); else addEventListener('load', () => setTimeout(start, 50));
})();
