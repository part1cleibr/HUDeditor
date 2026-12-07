// Dashboard layout: theme, add-a-part, layers, module tabs, live values, sidebar rail (settings / AI), AI key gate and finished alerts.
(function dash() {
  if (!document.getElementById('stTools') || !document.getElementById('stLeft') || !document.getElementById('side') || !window.toggleAI) return setTimeout(dash, 50);
  const $i = id => document.getElementById(id);
  const E = (t, a, ...k) => { const n = document.createElement(t); Object.entries(a || {}).forEach(([key, v]) => { if (key === 'on') Object.entries(v).forEach(([ev, f]) => n.addEventListener(ev, f)); else if (key === 'html') n.innerHTML = v; else if (key in n && key !== 'style') n[key] = v; else n.setAttribute(key, v); }); k.flat().forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(c))); return n; };
  const DEF = '#008b8b', KEY = 'hudUiTheme';
  const okHex = v => /^#?[0-9a-f]{6}$/i.test(v.trim()) ? '#' + v.trim().replace('#', '').toLowerCase() : null;
  const B = document.body;
  const ICO = {
    undo: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    redo: '<svg viewBox="0 0 24 24"><path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    ai: '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/></svg>',
    project: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    exp: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    set: '<svg viewBox="0 0 24 24"><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    blank: '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
    lib: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'
  };

  const css = `
§{--bg:#0b1416;--card:#0f1d20;--raise:#15282c;--line:#1f3a3f;--ink:#e3f1f2;--dim:#86a3a7;--soft:color-mix(in srgb,var(--ui) 30%,transparent);--st:var(--ui);--st2:var(--soft);background:var(--bg)!important;color:var(--ink)}
§ ::selection{background:var(--soft)}
§ #top#top,§ #dAdd,§ #stLeft#stLeft,§ main,§ aside.r#side#side,§ #aiDock#aiDock,§ #drawer#drawer,#dRail,#dNew{background:var(--card)!important;border:1px solid var(--line)!important;border-radius:14px!important;box-shadow:none!important;backdrop-filter:none!important}
§ svg{stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
/* top */
§ #top#top{position:fixed!important;top:12px!important;left:12px!important;right:12px!important;height:56px!important;padding:0 12px 0 14px!important;gap:14px!important;display:flex!important;align-items:center!important}
§ #stTools,§ #stHint,§ #stLabel,§ #stDesign,§ #stLeft#stLeft>.h:not(.lyH),§ #stLeft#stLeft #mods,§ .dHide{display:none!important}
§ #top#top .acts{display:flex!important;align-items:center!important;gap:8px!important;margin-left:auto!important}
§ #top#top .acts .sep{width:1px;height:22px;background:var(--line);margin:0 4px}
§ #top#top button{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;height:32px!important;padding:0 12px!important;line-height:1!important;font-size:13px!important;font-weight:500!important;background:var(--raise)!important;border:1px solid var(--line)!important;border-radius:9px!important;color:var(--ink)!important;box-shadow:none!important}
§ #top#top button:hover{border-color:color-mix(in srgb,var(--ui) 60%,var(--line))!important}
§ #top#top button.pri{background:var(--ui)!important;color:var(--on,#fff)!important;border-color:transparent!important;font-weight:600!important}
§ #top#top button.ico{width:32px!important;padding:0!important}
§ #top#top button svg{width:16px;height:16px;flex:none;display:block}
#dTheme{display:flex;align-items:center;gap:10px;font-size:12.5px;color:var(--dim)}
.cf{display:inline-flex;align-items:center;gap:0;height:32px;border:1px solid var(--line);border-radius:9px;background:var(--raise);overflow:hidden;flex:none;vertical-align:middle}
.cf input[type=color]{width:34px;height:32px;border:0;padding:0;background:none;cursor:pointer;flex:none}
.cf input[type=color]::-webkit-color-swatch-wrapper{padding:0}.cf input[type=color]::-webkit-color-swatch{border:0}
.cf input.hex{width:78px;height:30px;border:0!important;background:transparent!important;color:var(--ink)!important;font:12px ui-monospace,Menlo,Consolas,monospace!important;text-transform:uppercase;padding:0 10px!important;outline:none;box-shadow:none!important}
.cf.bad input.hex{color:#f87171!important}
/* add a part */
§ #dAdd{position:fixed;top:80px;left:12px;width:236px;z-index:31;padding:12px 12px 10px}
.dH{font-size:13px;font-weight:600;color:var(--ink);margin:0 2px 10px;display:flex;align-items:center;gap:8px}.dH .n{color:var(--dim);font-weight:500}
#dAdd .adds{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}
#dAdd .ad{display:flex;align-items:center;gap:7px;height:30px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--ink);font-size:12.5px;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden}
#dAdd .ad i{font-style:normal;width:14px;text-align:center;color:var(--ui);flex:none;font-size:12px}
#dAdd .ad:hover{background:var(--raise)}#dAdd .ad.on{background:var(--ui);color:var(--on,#fff)}#dAdd .ad.on i{color:inherit}
/* layers */
§ #stLeft#stLeft{position:fixed!important;top:var(--layTop,236px)!important;left:12px!important;width:236px!important;bottom:12px!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;padding:12px 6px 6px!important;z-index:30!important}
§ #stLeft#stLeft .lyH{padding:0 8px!important;margin-bottom:8px}
§ #stLeft#stLeft #stLayers{flex:1;overflow:auto;padding:0!important}
§ #stLeft#stLeft #stLayers>div{border-radius:8px!important;margin:1px 0!important;height:30px;display:flex!important;align-items:center!important;padding:0 10px!important;font-size:12.5px!important}
§ #stLeft#stLeft #stLayers>div.on{background:var(--soft)!important;color:#fff!important}
/* main */
§ main{position:fixed!important;top:80px!important;left:260px!important;right:380px!important;bottom:12px!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;transition:right .2s}
§.dPanelOff main{right:68px!important}
#dTabs{display:flex;align-items:center;gap:6px;height:46px;padding:0 10px;border-bottom:1px solid var(--line);flex:none;min-width:0}
#dTabs .dTabsL{display:flex;align-items:center;gap:4px;min-width:0;flex:0 1 auto;overflow-x:auto;scrollbar-width:none}
#dTabs .dTabsL::-webkit-scrollbar{display:none}
#dTabs .dmt{position:relative;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:8px;font-size:13px;color:var(--dim);cursor:pointer;white-space:nowrap;flex:none;user-select:none}
#dTabs .dmt:hover{background:var(--raise);color:var(--ink)}#dTabs .dmt.on{background:var(--soft);color:#fff}
#dTabs .dmt .x{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:4px;font-size:10px;line-height:1;opacity:0;margin-right:-4px}
#dTabs .dmt:hover .x,#dTabs .dmt.on .x{opacity:.7}#dTabs .dmt .x:hover{opacity:1;background:rgba(255,255,255,.12)}
#dPlus{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border-radius:8px;border:1px solid var(--line);background:var(--raise);color:var(--ink);cursor:pointer;flex:none;line-height:0}
#dPlus svg{width:16px;height:16px;display:block}#dPlus:hover,#dPlus.on{border-color:var(--ui);color:#fff}
#dTabs .hint{margin-left:auto;font-size:12px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;padding-left:10px}
@media (max-width:1250px){#dTabs .hint{display:none}}
#dNew{position:fixed;z-index:80;width:300px;padding:10px;display:none}#dNew.open{display:block}
#dNew .ttl{font-size:12px;color:var(--dim);padding:4px 8px 8px}
#dNew .o{display:flex;align-items:center;gap:12px;width:100%;padding:10px 8px;border:0;border-radius:10px;background:transparent;color:var(--ink);text-align:left;cursor:pointer}
#dNew .o:hover{background:var(--raise)}
#dNew .o .ic{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9px;background:var(--raise);color:var(--ui);flex:none}#dNew .o .ic svg{width:18px;height:18px}
#dNew .o b{display:block;font-size:13px;font-weight:600}#dNew .o small{display:block;font-size:12px;color:var(--dim);margin-top:2px}
§ #stage#stage{position:relative!important;flex:1!important;inset:auto!important;min-height:0;background-color:var(--bg)!important;background-image:radial-gradient(color-mix(in srgb,var(--ui) 18%,transparent) 1px,transparent 1px)!important;background-size:18px 18px!important}
#dVals{display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border-top:1px solid var(--line);flex:none;min-width:0}
#dVals .t{font-size:12px;color:var(--dim);flex:none}
#dVals .vs{display:flex;gap:5px;overflow:hidden;min-width:0;-webkit-mask-image:linear-gradient(to right,#000 92%,transparent);mask-image:linear-gradient(to right,#000 92%,transparent)}
#dVals code{font:11.5px ui-monospace,Menlo,Consolas,monospace;padding:3px 7px;border-radius:6px;background:var(--soft);color:var(--ink);cursor:pointer;white-space:nowrap;line-height:1.2}
#dVals code:hover{background:var(--ui);color:var(--on,#fff)}
§ #stZoom#stZoom{position:absolute!important;left:12px!important;right:auto!important;top:auto!important;bottom:calc(52px + var(--luaH,0px))!important;height:34px!important;display:flex!important;align-items:center!important;gap:2px!important;padding:0 4px!important;background:var(--card)!important;border:1px solid var(--line)!important;border-radius:9px!important;font-size:12px!important;z-index:5!important}
§ #stZoom#stZoom button{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:26px!important;height:26px!important;padding:0!important;line-height:0!important;border:0!important;border-radius:6px!important;background:transparent!important;color:var(--ink)!important}
§ #stZoom#stZoom button:hover{background:var(--raise)!important}§ #stZoom#stZoom button svg{width:14px;height:14px}
§ #stZoom#stZoom span{min-width:48px;text-align:center;line-height:26px}
§ #bar#bar{position:absolute!important;left:auto!important;right:12px!important;top:auto!important;bottom:calc(52px + var(--luaH,0px))!important;height:34px!important;padding:0 4px!important;display:flex!important;align-items:center!important;gap:4px!important;background:var(--card)!important;border:1px solid var(--line)!important;border-radius:9px!important;transform:none!important;z-index:5!important}
§ #bar#bar .tog,§ #bar#bar button{display:inline-flex!important;align-items:center!important;height:26px!important;padding:0 10px!important;border-radius:6px!important;font-size:12px!important;line-height:1!important;margin:0!important}
§ #bar#bar .tog input{display:none}
§ #bar#bar .tog:has(input:checked){background:var(--soft);color:#fff}
/* rail */
#dRail{position:fixed;top:80px;right:12px;bottom:12px;width:48px;z-index:32;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 0}
#dRail button{position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:0;border-radius:10px;background:transparent;color:var(--dim);cursor:pointer}
#dRail button svg{width:18px;height:18px;display:block}
#dRail button:hover{background:var(--raise);color:var(--ink)}#dRail button.on{background:var(--soft);color:#fff}
#dRail .dot{position:absolute;top:4px;right:4px;width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px var(--card);display:none}
#dRail button.done .dot{display:block;animation:dPulse 1.2s ease-in-out infinite}
#dRail button.busy:after{content:'';position:absolute;inset:2px;border-radius:12px;border:2px solid transparent;border-top-color:var(--ui);border-right-color:var(--ui);animation:dSpin .9s linear infinite}
@keyframes dSpin{to{transform:rotate(360deg)}}@keyframes dPulse{50%{transform:scale(1.4);opacity:.55}}
#dRail .sep{width:22px;height:1px;background:var(--line);margin:2px 0}
/* right panel */
§ aside.r#side#side{position:fixed!important;top:80px!important;right:68px!important;bottom:12px!important;left:auto!important;width:300px!important;height:auto!important;overflow:auto!important;padding:4px 0 10px!important;z-index:31!important;transform:none!important}
§ #aiDock#aiDock{position:fixed!important;top:80px!important;right:68px!important;bottom:12px!important;left:auto!important;width:300px!important;height:auto!important;max-height:none!important;transform:none!important;opacity:1!important;pointer-events:auto!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;z-index:31!important}
§.dTabAI aside.r#side#side,§:not(.dTabAI) #aiDock#aiDock,§.dPanelOff aside.r#side#side,§.dPanelOff #aiDock#aiDock{display:none!important}
/* inspector */
§ aside.r#side#side details{border:0!important;border-bottom:1px solid var(--line)!important;margin:0!important;padding:0 14px!important;background:transparent!important;border-radius:0!important}
§ aside.r#side#side details:last-of-type{border-bottom:0!important}
§ aside.r#side#side details[data-dup]{display:none!important}
§ aside.r#side#side summary{display:flex!important;align-items:center!important;gap:8px!important;height:44px!important;padding:0!important;margin:0!important;font-size:13px!important;font-weight:600!important;letter-spacing:0!important;text-transform:none!important;color:var(--ink)!important;cursor:pointer;list-style:none}
§ aside.r#side#side summary::-webkit-details-marker{display:none}
§ aside.r#side#side summary:after{content:'';margin-left:auto;width:7px;height:7px;border-right:2px solid var(--dim);border-bottom:2px solid var(--dim);transform:rotate(45deg) translate(-2px,-2px);transition:transform .15s}
§ aside.r#side#side details[open]>summary:after{transform:rotate(-135deg) translate(-2px,-2px)}
§ aside.r#side#side .pill{font-size:11px;font-weight:500;padding:2px 8px;border-radius:999px;background:var(--soft);color:#fff}
§ aside.r#side#side details>*:not(summary){margin:0 0 10px!important}
§ aside.r#side#side details[open]{padding-bottom:6px!important}
§ aside.r#side#side .dSub{font-size:11px;font-weight:600;color:var(--dim);text-transform:uppercase;letter-spacing:.06em;margin:14px 0 8px!important}
§ aside.r#side#side .dSub.first{margin-top:2px!important}
§ aside.r#side#side details>label,§ #aiDock#aiDock .aiSet label{display:grid!important;grid-template-columns:84px minmax(0,1fr)!important;align-items:center!important;gap:10px!important;font-size:12.5px!important;color:var(--dim)!important;min-height:32px;margin:0 0 8px!important}
§ aside.r#side#side details>label>input[type=checkbox]{justify-self:end}
§ aside.r#side#side details>label>span.row,§ aside.r#side#side details>label>.row{display:flex!important;align-items:center!important;gap:6px!important;min-width:0!important;margin:0!important;flex-wrap:nowrap!important}
§ aside.r#side#side label .row>select{flex:1;min-width:0}
§ aside.r#side#side label .row>input[type=range],§ aside.r#side#side details>label>input[type=range]{flex:1;min-width:0;width:auto!important}
§ aside.r#side#side label .row>input[type=number]{width:58px!important;flex:none}
§ aside.r#side#side label .row>input[type=checkbox]{flex:none}
§ aside.r#side#side label .row>.cf{margin-left:auto}
§ aside.r#side#side .cf+input[type=text],§ aside.r#side#side .cf~input[placeholder^="#"],§ aside.r#side#side button.sw{display:none!important}
§ aside.r#side#side input:not([type=checkbox]):not([type=range]):not([type=color]),§ aside.r#side#side select,§ #aiDock#aiDock input:not([type=checkbox]),§ #aiDock#aiDock select{height:32px!important;box-sizing:border-box!important;width:100%;padding:0 10px!important;border:1px solid var(--line)!important;border-radius:8px!important;background:var(--raise)!important;color:var(--ink)!important;font-size:12.5px!important;outline:none}
§ aside.r#side#side .cf input.hex{height:30px!important;border:0!important;width:78px!important;background:transparent!important}
§ aside.r#side#side input:focus,§ aside.r#side#side select:focus,§ #aiDock#aiDock input:focus,§ #aiDock#aiDock textarea:focus{border-color:var(--ui)!important}
§ aside.r#side#side input[type=range]{accent-color:var(--ui);height:20px}
§ aside.r#side#side input[type=checkbox],§ #aiDock#aiDock input[type=checkbox]{appearance:none;-webkit-appearance:none;width:34px!important;height:20px!important;border-radius:999px;background:var(--line)!important;position:relative;cursor:pointer;margin:0!important;flex:none;transition:background .15s}
§ aside.r#side#side input[type=checkbox]:before,§ #aiDock#aiDock input[type=checkbox]:before{content:'';position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .15s}
§ aside.r#side#side input[type=checkbox]:checked,§ #aiDock#aiDock input[type=checkbox]:checked{background:var(--ui)!important}
§ aside.r#side#side input[type=checkbox]:checked:before,§ #aiDock#aiDock input[type=checkbox]:checked:before{left:17px}
§ aside.r#side#side details>.row{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px!important}
§ aside.r#side#side details>.row.xy{display:grid!important;grid-template-columns:16px minmax(0,1fr) 16px minmax(0,1fr)!important;gap:8px!important}
§ aside.r#side#side details>.row.xy .hint{text-align:center;margin:0!important}
§ aside.r#side#side details>.row>button{flex:1 1 0;min-width:0}
§ aside.r#side#side details>.row.qs .hint{flex:0 0 84px;margin:0!important}
§ aside.r#side#side details>.row.qs button{flex:1 1 0}
§ aside.r#side#side button,§ #aiDock#aiDock button{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:32px!important;padding:0 10px!important;border-radius:8px!important;border:1px solid var(--line)!important;background:var(--raise)!important;color:var(--ink)!important;font-size:12.5px!important;line-height:1!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:none!important;cursor:pointer}
§ aside.r#side#side button:hover,§ #aiDock#aiDock button:hover{border-color:color-mix(in srgb,var(--ui) 60%,var(--line))!important}
§ aside.r#side#side button.bad{color:#f87171!important}
§ aside.r#side#side button.pri,§ #aiDock#aiDock button.pri{background:var(--ui)!important;border-color:transparent!important;color:var(--on,#fff)!important;font-weight:600!important}
§ aside.r#side#side .hint{font-size:12px!important;color:var(--dim)!important;line-height:1.45}
§ aside.r#side#side .pyed{border:1px solid var(--line);border-radius:8px;overflow:hidden}
/* ai */
§ #aiDock#aiDock>*{flex:none}
§ #aiDock#aiDock .aiHd{display:flex!important;align-items:center!important;gap:6px!important;height:48px!important;padding:0 10px 0 14px!important;border-bottom:1px solid var(--line)!important;background:transparent!important;font-size:13px!important;font-weight:600!important}
§ #aiDock#aiDock .aiHd>:first-child{margin-right:auto}
§ #aiDock#aiDock .aiHd button{height:28px!important;padding:0 8px!important;border:0!important;background:transparent!important;color:var(--dim)!important;font-weight:500!important}
§ #aiDock#aiDock .aiHd button:hover{background:var(--raise)!important;color:var(--ink)!important}
§ #aiDock#aiDock .aiHd button[title=Close],§ #aiDock#aiDock .aiHd .x,§ #aiDock#aiDock .aiIdeas{display:none!important}
§ #aiDock#aiDock .aiSet{display:none;padding:12px 14px!important;border-bottom:1px solid var(--line)!important;overflow:auto;max-height:60%;background:transparent!important}
§ #aiDock#aiDock .aiSet.open{display:block!important}
§ #aiDock#aiDock .aiSet .row{display:flex!important;gap:8px!important;justify-content:flex-end;margin-top:6px}
§ #aiDock#aiDock .aiSet .hint,§ #aiDock#aiDock .aiSet small{display:block;font-size:12px;color:var(--dim);line-height:1.45;margin:0 0 8px}
§ #aiDock#aiDock .aiSet a{color:var(--ui)}
§ #aiDock#aiDock .aiLog{flex:1 1 auto!important;min-height:0!important;overflow:auto!important;padding:12px 14px!important;display:flex;flex-direction:column;gap:8px;max-height:none!important}
§ #aiDock#aiDock .aiLog>*{font-size:12.5px!important;line-height:1.5!important;border-radius:10px!important}
§ #aiDock#aiDock .aiTgt{display:grid!important;grid-template-columns:1fr 1fr!important;gap:6px!important;padding:8px 14px 0!important}
§ #aiDock#aiDock .aiTgt button{width:100%}
§ #aiDock#aiDock .aiTgt button.on{background:var(--soft)!important;border-color:var(--ui)!important;color:#fff!important}
§ #aiDock#aiDock .aiIn{display:flex!important;align-items:stretch!important;gap:8px!important;padding:8px 14px 14px!important;border:0!important;background:transparent!important}
§ #aiDock#aiDock .aiIn textarea{flex:1!important;min-width:0;min-height:44px!important;height:56px;max-height:110px!important;resize:none!important;box-sizing:border-box;padding:8px 10px!important;border:1px solid var(--line)!important;border-radius:10px!important;background:var(--raise)!important;color:var(--ink)!important;font:12.5px/1.4 inherit!important;outline:none}
§ #aiDock#aiDock .aiIn button{width:64px!important;height:auto!important;flex:none}
.dGate{display:none;padding:16px 14px 4px;font-size:12.5px;color:var(--dim);line-height:1.5}
.dGate .gi{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;background:var(--soft);color:#fff;margin-bottom:10px}.dGate .gi svg{width:20px;height:20px}
.dGate b{display:block;color:var(--ink);font-size:14px;margin-bottom:4px}
§.aiGate #aiDock#aiDock .dGate{display:block}
§.aiGate #aiDock#aiDock .aiLog,§.aiGate #aiDock#aiDock .aiTgt,§.aiGate #aiDock#aiDock .aiIn,§.aiGate #aiDock#aiDock .aiHd button,§.aiGate #aiDock#aiDock .dCancel{display:none!important}
§.aiGate #aiDock#aiDock .aiSet{display:block!important;max-height:none!important;border:0!important;flex:1 1 auto!important}
/* drawer, menus */
§ #drawer#drawer{top:80px!important;left:12px!important;bottom:12px!important;height:auto!important;z-index:58!important}
.ctxm .hexRow{padding:6px 10px}.ctxm .hexRow input{width:100%;height:28px;border:0;background:none;cursor:pointer}

/* cleanup pass */
§ #dAdd{width:248px!important;padding:12px 10px 10px!important}
#dAdd .adds{gap:2px!important}#dAdd .ad{gap:5px!important;padding:0 6px!important;font-size:12px!important}
§ #stLeft#stLeft{width:248px!important}§ main{left:272px!important}
@media (max-width:1600px){#dTabs .hint{display:none}}
§ aside.r#side#side details>label,§ #aiDock#aiDock .aiSet label{grid-template-columns:72px minmax(0,1fr)!important}
§ aside.r#side#side .cf input.hex{width:70px!important;padding:0 6px!important;font-size:11.5px!important;letter-spacing:-.02em}
§ aside.r#side#side label .row>select{min-width:64px!important;padding:0 6px!important}
§ aside.r#side#side summary:after,§ aside.r#side#side summary:before{content:''!important;font-size:0!important;background:none!important}
§ aside.r#side#side summary:before{display:none!important}
§ aside.r#side#side summary:after{display:block!important;flex:none;margin-left:auto!important;width:7px!important;height:7px!important;border:0!important;border-right:2px solid var(--dim)!important;border-bottom:2px solid var(--dim)!important}
§ #aiDock#aiDock .aiSet label:has(input[type=checkbox]){grid-template-columns:auto minmax(0,1fr)!important;align-items:start!important;font-size:12px!important;line-height:1.45}
§ #aiDock#aiDock .aiSet label:has(input[type=checkbox]) input{margin-top:1px!important}
§.aiGate #aiDock#aiDock .dGateHide{display:none!important}

§ #aiDock#aiDock .aiModelBox{display:flex!important;gap:6px;flex-wrap:wrap;min-width:0}
§ #aiDock#aiDock .aiModelBox select{flex:1 1 0!important;min-width:0!important;width:auto!important}
§ #aiDock#aiDock .aiModelBox input{flex:1 1 100%!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;min-width:0!important}
§ #aiDock#aiDock .aiModelBox,§ #aiDock#aiDock .aiModelBox select{box-sizing:border-box!important;max-width:100%!important}
§ #aiDock#aiDock .aiModelLoad{flex:none;width:32px;height:32px;padding:0!important;display:inline-flex!important;align-items:center;justify-content:center;font-size:15px}
§ #aiDock#aiDock .aiModelNote{margin:-2px 0 10px 82px!important;font-size:11.5px!important}
`.replace(/§/g, 'html body.st.dash');
  const st = E('style', { id: 'dashCss' }); st.textContent = css;
  const keep = () => document.head.append(st); keep(); window.addEventListener('load', () => { keep(); setTimeout(keep, 1500); });
  B.classList.add('dash');

  // ---------- colour fields: swatch + hex
  function enhance(inp) {
    if (inp._hex || inp.closest('.cf') || inp.closest('.ctxm')) return; inp._hex = 1;
    const wrap = E('span', { className: 'cf' }); inp.replaceWith(wrap);
    const hx = E('input', { type: 'text', className: 'hex', maxLength: 7, spellcheck: false, value: (inp.value || '').toUpperCase() });
    wrap.append(inp, hx);
    inp.addEventListener('input', () => { hx.value = inp.value.toUpperCase(); wrap.classList.remove('bad'); });
    hx.addEventListener('input', () => { const v = okHex(hx.value); wrap.classList.toggle('bad', !v); if (v) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); } });
    hx.addEventListener('blur', () => { hx.value = inp.value.toUpperCase(); wrap.classList.remove('bad'); });
    inp._hx = hx;
  }
  const scanColours = root => (root || document).querySelectorAll('aside.r input[type=color], #drawer input[type=color]').forEach(enhance);

  // ---------- theme
  const setUi = c => { B.style.setProperty('--ui', c); const n = parseInt(c.slice(1), 16), l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)); B.style.setProperty('--on', l > 165 ? '#0b1416' : '#fff'); };
  let ui = okHex(localStorage.getItem(KEY) || '') || DEF; setUi(ui);
  const tc = E('input', { type: 'color', value: ui });
  const theme = E('div', { id: 'dTheme' }, 'Theme', tc); enhance(tc);
  tc.addEventListener('input', () => { const v = okHex(tc.value); if (v) { setUi(v); localStorage.setItem(KEY, v); } });
  const brand = document.querySelector('#top .brand'); brand && brand.after(theme);

  // ---------- add a part
  const add = E('div', { id: 'dAdd' }, E('div', { className: 'dH' }, 'Add a part'));
  const grid = E('div', { className: 'adds' }); add.append(grid);
  [...$i('stTools').querySelectorAll('button')].forEach(b => {
    const ic = (b.querySelector('span') || {}).textContent || '', lab = (b.querySelector('b') || {}).textContent || b.title;
    const n = E('button', { className: 'ad' + (/^select/i.test(lab) ? ' sel' : ''), title: b.title, on: { click: ev => { ev.stopPropagation(); const r = n.getBoundingClientRect(); if (/live value/i.test(b.title)) uxValueMenu(r.right + 6, r.top, null); else b.click(); } } }, E('i', {}, ic), lab.replace(/^Image.*$/i, 'Image'));
    grid.append(n);
  });
  document.body.append(add);
  const left = $i('stLeft');
  const lh = E('div', { className: 'dH lyH' }, 'Layers', E('span', { className: 'n' }, ''));
  left.prepend(lh);
  const fitLeft = () => { const r = add.getBoundingClientRect(); B.style.setProperty('--layTop', Math.round(r.bottom + 12) + 'px'); };

  // ---------- module tabs
  const main = document.querySelector('main');
  const tabsL = E('div', { className: 'dTabsL' });
  const plus = E('button', { id: 'dPlus', title: 'New module', html: ICO.plus });
  const hint = E('div', { className: 'hint' }, 'Right-click a part for more options');
  const tabs = E('div', { id: 'dTabs' }, tabsL, plus, hint);
  main.prepend(tabs);
  const pop = E('div', { id: 'dNew' }, E('div', { className: 'ttl' }, 'New module'),
    E('button', { className: 'o', on: { click: () => { closePop(); addModule(blank()); } } }, E('span', { className: 'ic', html: ICO.blank }), E('span', {}, E('b', {}, 'Start from scratch'), E('small', {}, 'An empty module to build yourself'))),
    E('button', { className: 'o', on: { click: () => { closePop(); window.openCatalog && openCatalog(); } } }, E('span', { className: 'ic', html: ICO.lib }), E('span', {}, E('b', {}, 'Open design library'), E('small', {}, 'Pick a ready-made HUD and edit it'))));
  document.body.append(pop);
  const closePop = () => { pop.classList.remove('open'); plus.classList.remove('on'); };
  plus.addEventListener('click', ev => { ev.stopPropagation(); if (pop.classList.contains('open')) return closePop(); const r = plus.getBoundingClientRect(); pop.classList.add('open'); plus.classList.add('on'); pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px'; pop.style.top = (r.bottom + 6) + 'px'; });
  document.addEventListener('mousedown', ev => { if (!pop.contains(ev.target) && ev.target !== plus && !plus.contains(ev.target)) closePop(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closePop(); });
  let tabSig = '';
  function renderTabs(force) {
    const sig = P.modules.map(m => m.name).join('\u0001') + '|' + cur;
    if (sig === tabSig && !force) return; tabSig = sig; tabsL.innerHTML = '';
    P.modules.forEach((m, i) => {
      const x = E('span', { className: 'x', title: 'Close (deletes this module)' }, '\u2715');
      x.addEventListener('click', ev => { ev.stopPropagation(); cur = i; sel = -1; delModule(); });
      const t = E('div', { className: 'dmt' + (i === cur ? ' on' : ''), title: m.name }, E('span', {}, m.name || 'Module'), x);
      t.addEventListener('click', () => { cur = i; sel = -1; renderAll(); });
      t.addEventListener('auxclick', ev => { if (ev.button === 1) { cur = i; sel = -1; delModule(); } });
      t.addEventListener('contextmenu', ev => { ev.preventDefault(); const row = $i('mods') && $i('mods').children[i]; row && row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: ev.clientX, clientY: ev.clientY })); });
      tabsL.append(t);
    });
    const on = tabsL.querySelector('.on'); on && on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  // ---------- live values
  const VV = typeof VALUES !== 'undefined' ? Object.keys(VALUES) : [];
  const vs = E('div', { className: 'vs' });
  VV.forEach(k => vs.append(E('code', { title: 'Insert {' + k + '} into the selected text', on: { click: () => insertValue(k) } }, '{' + k + '}')));
  main.append(E('div', { id: 'dVals' }, E('span', { className: 't' }, 'Live values'), vs));

  // ---------- rail: module settings / AI chat
  const rSet = E('button', { title: 'Module settings', html: ICO.set });
  const rAI = E('button', { title: 'AI coder (Ctrl+I)', html: ICO.ai + '<span class="dot"></span>' });
  document.body.append(E('div', { id: 'dRail' }, rSet, rAI));
  const origAI = window.toggleAI;
  let tab = 'set';
  const panelOff = () => B.classList.contains('dPanelOff');
  const baseTitle = document.title;
  function paint() { rSet.classList.toggle('on', !panelOff() && tab === 'set'); rAI.classList.toggle('on', !panelOff() && tab === 'ai'); }
  function setTab(t, fromRail) {
    if (fromRail && t === tab && !panelOff()) { B.classList.add('dPanelOff'); return paint(); }
    tab = t; B.classList.remove('dPanelOff'); B.classList.toggle('dTabAI', t === 'ai');
    if (t === 'ai') {
      if (!$i('aiDock')) origAI(true);
      const d = $i('aiDock'); d && d.classList.add('open'); B.classList.add('aiOpen');
      rAI.classList.remove('done'); document.title = baseTitle; gate();
      const ta = d && d.querySelector('.aiIn textarea'); if (ta && !B.classList.contains('aiGate')) setTimeout(() => ta.focus(), 30);
    }
    paint();
  }
  rSet.addEventListener('click', () => setTab('set', true));
  rAI.addEventListener('click', () => setTab('ai', true));
  window.toggleAI = on => { if (on === false) return setTab('set'); if (on === undefined && tab === 'ai' && !panelOff()) return setTab('set'); setTab('ai'); };

  // ---------- API key gate
  const gateMsg = E('div', { className: 'dGate' }, E('div', { className: 'gi', html: ICO.ai }), E('b', {}, 'Connect an AI to start'), 'Add an API key to use the AI coder. Gemini and Groq both give free keys in a minute.');
  function gate() {
    const d = $i('aiDock'); if (!d) return;
    if (!d.contains(gateMsg)) { const hd = d.querySelector('.aiHd'); hd ? hd.after(gateMsg) : d.prepend(gateMsg); }
    const need = window.aiNeedsKey ? aiNeedsKey() : false, was = B.classList.contains('aiGate');
    B.classList.toggle('aiGate', need);
    if (need) {
      const sb = d.querySelector('.aiSet');
      if (!sb || !sb.classList.contains('open') || !sb.children.length) window.aiSettings && aiSettings();
      d.querySelectorAll('.aiSet label').forEach(l => { if (/^\s*address/i.test(l.textContent)) l.classList.add('dGateHide'); });
      d.querySelectorAll('.aiSet button').forEach(b => { if (/^cancel$/i.test(b.textContent.trim())) b.classList.add('dCancel'); if (/^save$/i.test(b.textContent.trim())) b.textContent = 'Save and start'; });
    } else if (was) {
      const nc = [...d.querySelectorAll('.aiHd button')].find(b => /new chat/i.test(b.textContent + b.title)); nc && nc.click();
      const ta = d.querySelector('.aiIn textarea'); ta && setTimeout(() => ta.focus(), 30);
    }
  }
  document.addEventListener('aikey', () => setTimeout(gate, 0));

  // ---------- finished alerts
  let wasBusy = false;
  function chime() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); [660, 880].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.0001, a.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.08, a.currentTime + i * 0.12 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + i * 0.12 + 0.25); o.connect(g).connect(a.destination); o.start(a.currentTime + i * 0.12); o.stop(a.currentTime + i * 0.12 + 0.3); }); setTimeout(() => a.close(), 900); } catch (e) {} }
  function finished() {
    const away = document.hidden || tab !== 'ai' || panelOff();
    window.uxToast && uxToast('\u2713 AI coder finished');
    chime();
    if (away) { rAI.classList.add('done'); document.title = '\u2713 AI finished \u00B7 ' + baseTitle; }
    if (document.hidden && window.Notification && Notification.permission === 'granted') { try { const n = new Notification('AI coder finished', { body: 'Your HUD changes are ready to check.' }); n.onclick = () => { window.focus(); setTab('ai'); n.close(); }; } catch (e) {} }
  }
  document.addEventListener('aibusy', ev => {
    const b = !!ev.detail; rAI.classList.toggle('busy', b);
    if (b && !wasBusy) { rAI.classList.remove('done'); try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} }
    if (!b && wasBusy) finished();
    wasBusy = b;
  });
  window.addEventListener('focus', () => { if (tab === 'ai' && !panelOff()) { document.title = baseTitle; rAI.classList.remove('done'); } });

  // ---------- inspector tidy
  const GROUPS = [[/^(x|y)$|centre/i, 'Position and size'], [/^text$|^image|^value|^label/i, 'Content'], [/colour|size|line up|bold|shadow|font|opacity|box/i, 'Style'], [/show|hide|when|rule/i, 'Rules']];
  function tidySide() {
    const side = $i('side');
    side.querySelectorAll('details').forEach(d => {
      const s = d.querySelector('summary'); if (!s || s.dataset.tidy) return;
      const t = s.textContent.trim(), m = t.match(/^Selected:?\s*(.*)$/i);
      if (m) { s.dataset.tidy = 1; s.textContent = ''; const e = sel >= 0 && M() && M().elements[sel]; s.append(E('span', {}, e ? (elLabel(e) || 'Part') : 'Selected'), E('span', { className: 'pill' }, (e && e.type ? e.type[0].toUpperCase() + e.type.slice(1) : m[1]) || 'Part')); }
      else s.dataset.tidy = 1;
    });
    side.querySelectorAll('details>.row').forEach(r => {
      const hs = [...r.children].filter(c => c.classList.contains('hint')).map(c => c.textContent.trim());
      if (hs.join() === 'X,Y') r.classList.add('xy');
      if (/quick size/i.test(hs.join())) r.classList.add('qs');
    });
    let first = true, last = '';
    const sd = [...side.querySelectorAll('details')].find(d => d.querySelector('summary .pill'));
    if (sd && !sd.querySelector('.dSub')) {
      [...sd.children].forEach(c => { if (c.tagName === 'SUMMARY') return; const lab = (c.tagName === 'LABEL' ? c.firstChild && c.firstChild.textContent : c.textContent || '').trim(); const g = c.classList && c.classList.contains('xy') ? GROUPS[0] : GROUPS.find(([re]) => re.test(lab)); if (g && g[1] !== last) { last = g[1]; c.before(E('div', { className: 'dSub' + (first ? ' first' : '') }, g[1])); first = false; } });
    }
    scanColours(side);
  }
  new MutationObserver(() => tidySide()).observe($i('side'), { childList: true, subtree: true });

  // ---------- icons and leftovers
  function icons() {
    document.querySelectorAll('#top .acts button, #top > button').forEach(b => {
      if (b.dataset.dIco) return; const t = (b.title + ' ' + b.textContent).toLowerCase();
      const set = (k, lab, cls) => { b.dataset.dIco = 1; b.innerHTML = ICO[k] + (lab ? '<span>' + lab + '</span>' : ''); cls && b.classList.add(cls); };
      if (/^undo/.test(t)) set('undo', '', 'ico'); else if (/^redo/.test(t)) set('redo', '', 'ico');
      else if (/search/.test(t)) set('search', 'Search'); else if (/pack folder|project/.test(t)) set('project', 'Project');
      else if (/ai coder/.test(t)) set('ai', 'AI coder'); else if (/export/.test(t)) set('exp', 'Export pack', 'pri');
      else if (/new blank module/.test(t)) b.classList.add('dHide');
    });
    const z = $i('stZoom'); if (z && !z.dataset.dIco) { const bs = z.querySelectorAll('button'); if (bs.length === 2) { z.dataset.dIco = 1; bs[0].innerHTML = ICO.minus; bs[1].innerHTML = ICO.plus; } }
    document.querySelectorAll('#bar > *').forEach(b => { if (/^\s*inspector\s*$/i.test(b.textContent)) b.classList.add('dHide'); });
  }

  // ---------- accent default migration
  try { if (P.theme && String(P.theme.accent).toLowerCase() === '#a2ef44') { P.theme.accent = THEME_DEF.accent; changed(true); } } catch (e) {}

  function tick() {
    try {
      renderTabs(); fitLeft(); icons();
      const m = M(); lh.querySelector('.n').textContent = m ? m.elements.length : '';
      add.querySelectorAll('.ad.sel').forEach(b => b.classList.toggle('on', sel < 0));
      document.querySelectorAll('.cf input[type=color]').forEach(i => { if (i._hx && document.activeElement !== i._hx && i._hx.value !== i.value.toUpperCase()) i._hx.value = i.value.toUpperCase(); });
      const lua = $i('lua'); B.style.setProperty('--luaH', lua && lua.offsetParent && main.contains(lua) ? lua.offsetHeight + 'px' : '0px');
    } catch (e) { console.warn('dash tick', e); }
  }
  setInterval(tick, 250); tick(); tidySide(); scanColours();
  origAI(true); setTab('set'); paint();
  window.dashTab = setTab;
})();
