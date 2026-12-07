// Dashboard layout (design v2 / w1): cards, module tabs, compact Add a part, hex colour fields.
(function dash() {
  if (!document.getElementById('stTools') || !document.getElementById('stLeft')) return setTimeout(dash, 50);
  const $i = id => document.getElementById(id);
  const E = (tag, props, ...kids) => { const el = document.createElement(tag); props = props || {};
    Object.entries(props).forEach(([k, v]) => { if (k === 'on') Object.entries(v).forEach(([ev, fn]) => el.addEventListener(ev, fn)); else if (k === 'className') el.className = v; else if (k === 'style') el.style.cssText = v; else el.setAttribute(k, v); });
    kids.flat().forEach(c => { if (c != null) el.append(c.nodeType ? c : document.createTextNode(c)); }); return el; };
  const DEF = '#008b8b', KEY = 'hudUiTheme';
  const okHex = v => { v = String(v || '').trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(c => c + c).join(''); return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null; };

  const css = `
body.st.dash{--ui:${DEF};--st:var(--ui);--bg:color-mix(in srgb,var(--ui) 7%,#080c10);--card:color-mix(in srgb,var(--ui) 9%,#10161c);--raise:color-mix(in srgb,var(--ui) 15%,#18222a);--line:color-mix(in srgb,var(--ui) 20%,#1f2a33);--soft:color-mix(in srgb,var(--ui) 28%,transparent);--tint:color-mix(in srgb,var(--ui) 55%,#e8f4f5);--st2:var(--soft);--st3:color-mix(in srgb,var(--ui) 16%,#111);--panel:var(--card);--ink:#e6eff1;--dim:#8396a0;background:var(--bg)!important;color:var(--ink)}
html body.st.dash #top#top,html body.st.dash #dAdd#dAdd,html body.st.dash #stLeft#stLeft,html body.st.dash main,html body.st.dash aside.r#side#side,html body.st.dash #aiDock#aiDock,html body.st.dash #drawer#drawer{background:var(--card)!important;border:1px solid var(--line)!important;border-radius:14px!important;box-shadow:none!important;backdrop-filter:none!important}
html body.st.dash #top#top{top:12px!important;left:12px!important;right:12px!important;height:56px!important;padding:0 12px 0 14px!important;gap:18px!important}
html body.st.dash #stTools,html body.st.dash #stHint,html body.st.dash #stLabel,html body.st.dash #stDesign,html body.st.dash #stLeft#stLeft .h:not(.lyH),html body.st.dash #stLeft#stLeft #mods{display:none!important}
html body.st.dash #top#top .brand{font-size:15px}
#dTheme{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--dim)}
/* hex colour field */
.cf{display:inline-flex!important;align-items:center;border:1px solid var(--line);border-radius:8px;background:var(--raise);height:30px;overflow:hidden;flex:none;vertical-align:middle}
.cf input[type=color]{-webkit-appearance:none;appearance:none;width:30px!important;height:30px!important;padding:0!important;margin:0!important;border:0!important;border-right:1px solid var(--line)!important;border-radius:0!important;background:none!important;cursor:pointer;flex:none}
.cf input[type=color]::-webkit-color-swatch-wrapper{padding:0}.cf input[type=color]::-webkit-color-swatch{border:0;border-radius:0}.cf input[type=color]::-moz-color-swatch{border:0}
.cf input.hex{border:0!important;background:transparent!important;color:var(--ink)!important;font:12.5px Consolas,Menlo,monospace!important;width:80px!important;padding:0 9px!important;height:30px;text-transform:uppercase;outline:none;box-shadow:none!important}
.cf.bad{border-color:#ef4444}
/* left column */
#dAdd#dAdd{position:fixed;top:80px;left:12px;width:236px;z-index:30;overflow:hidden}
.dHd{display:flex;align-items:center;gap:8px;padding:11px 14px;border-bottom:1px solid var(--line);font-weight:600;font-size:13px;color:var(--ink)}.dHd .sub{color:var(--dim);font-weight:400;font-size:12px}
#dAdd#dAdd .adds{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:8px}
#dAdd#dAdd .ad{display:flex;align-items:center;gap:6px;height:28px;padding:0 7px;border:0;border-radius:7px;background:transparent;color:var(--ink);font-size:12px;cursor:pointer;white-space:nowrap;overflow:hidden}
#dAdd#dAdd .ad i{font-style:normal;width:14px;text-align:center;color:var(--tint);font-size:12px;flex:none}#dAdd#dAdd .ad:hover{background:var(--raise)}#dAdd#dAdd .ad.on{background:var(--ui);color:var(--on)}#dAdd#dAdd .ad.on i{color:var(--on)}
html body.st.dash #stLeft#stLeft{top:var(--layTop,224px)!important;left:12px!important;width:236px!important;bottom:12px!important;overflow:hidden}
html body.st.dash #stLeft#stLeft .lyH{display:flex!important;align-items:center;gap:8px;padding:11px 14px!important;border-bottom:1px solid var(--line)!important;font-size:13px!important;font-weight:600!important;text-transform:none!important;letter-spacing:0!important;color:var(--ink)!important;margin:0!important}
html body.st.dash #stLeft#stLeft .lyH .stCount{color:var(--dim);font-weight:400;font-size:12px}
html body.st.dash #stLayers{padding:6px;overflow:auto;flex:1}
html body.st.dash #stLayers>div{border-radius:7px!important;margin:0 0 1px!important}html body.st.dash #stLayers>div:hover{background:var(--raise)!important}html body.st.dash #stLayers>div.on{background:var(--soft)!important;color:#fff}
/* centre card */
html body.st.dash main{top:80px!important;left:260px!important;right:328px!important;bottom:12px!important;overflow:hidden;display:flex!important;flex-direction:column}
html body.st.dash.noInsp main{right:12px!important}
#dTabs{display:flex;align-items:center;gap:4px;padding:7px 8px;border-bottom:1px solid var(--line);flex:none;position:relative;z-index:8;min-height:44px}
#dTabs .dTabsL{flex:0 1 auto!important;display:flex;gap:4px;overflow:auto;scrollbar-width:none;min-width:0}
#dTabs .dmt{color:var(--dim);font-size:12.5px;padding:6px 6px 6px 11px;border-radius:8px;display:flex;gap:6px;align-items:center;cursor:pointer;white-space:nowrap;user-select:none}
#dTabs .dmt:hover{background:var(--raise);color:var(--ink)}#dTabs .dmt.on{background:var(--soft);color:#fff}
#dTabs .dmt .x{border:0;background:transparent;color:inherit;opacity:0;width:18px;height:18px;border-radius:5px;cursor:pointer;font-size:11px;padding:0}#dTabs .dmt:hover .x,#dTabs .dmt.on .x{opacity:.55}#dTabs .dmt .x:hover{opacity:1;background:#ef444455}
#dPlus{width:28px;height:28px;border:0;border-radius:8px;background:transparent;color:var(--dim);font-size:17px;cursor:pointer;flex:none}#dPlus:hover,#dPlus.open{background:var(--raise);color:#fff}
#dTabs .hint{margin-left:auto;color:var(--dim);font-size:12px;padding-right:6px;white-space:nowrap}
#dNew{position:absolute;top:42px;width:300px;background:color-mix(in srgb,var(--ui) 10%,#141b21);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 50px #000a;padding:6px;display:none;z-index:50}#dNew.open{display:block}
#dNew .ttl{font-size:11.5px;color:var(--dim);padding:6px 10px 4px}#dNew .o{display:flex;gap:12px;align-items:center;padding:10px;border-radius:9px;cursor:pointer}#dNew .o:hover{background:var(--raise)}#dNew .o:hover i{background:var(--ui);color:var(--on)}
#dNew .o i{font-style:normal;width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:var(--raise);font-size:16px;flex:none}#dNew .o b{display:block;font-size:13px}#dNew .o small{color:var(--dim);font-size:12px}
html body.st.dash #stage#stage{flex:1;background:color-mix(in srgb,var(--ui) 5%,#070a0d) radial-gradient(color-mix(in srgb,var(--ui) 20%,#1c262e) 1px,transparent 1px) 0 0/22px 22px!important}
#dVals{display:flex;gap:10px;align-items:center;padding:8px 14px;border-top:1px solid var(--line);flex:none;overflow:hidden}
#dVals .t{color:var(--dim);font-size:12px;white-space:nowrap}#dVals .vs{display:flex;gap:5px;overflow:hidden;flex-wrap:nowrap}
#dVals code{padding:3px 7px;border-radius:6px;font:12px Consolas,Menlo,monospace!important;background:var(--soft);color:var(--tint);cursor:pointer;white-space:nowrap}#dVals code:hover{background:var(--ui);color:var(--on)}#dVals code.more{background:var(--raise);color:var(--ink)}
html body.st.dash #stZoom#stZoom{bottom:calc(58px + var(--luaH,0px))!important;left:12px!important;background:var(--card)!important;border:1px solid var(--line)!important}
html body.st.dash #bar#bar{bottom:calc(58px + var(--luaH,0px))!important;right:12px!important;background:var(--card)!important;border:1px solid var(--line)!important;box-shadow:none!important}
html body.st.dash #lua{border-top:1px solid var(--line)!important;background:color-mix(in srgb,var(--ui) 4%,#06090c)!important}
/* right column */
html body.st.dash aside.r#side#side{top:80px!important;right:12px!important;width:304px!important;bottom:12px!important;overflow:auto!important;left:auto!important}
html body.st.dash.aiOpen aside.r#side#side{bottom:calc(38vh + 24px)!important}
html body.st.dash #aiDock#aiDock{top:auto!important;left:auto!important;right:12px!important;bottom:12px!important;width:304px!important;height:38vh!important;z-index:31}
html body.st.dash.noInsp #aiDock#aiDock{height:auto!important;top:80px!important}
html body.st.dash #drawer#drawer{top:80px!important;left:12px!important;bottom:12px!important;width:320px!important;z-index:58!important}
/* cleaner inspector sections */
html body.st.dash aside.r details{border:0!important;border-bottom:1px solid var(--line)!important;margin:0!important;border-radius:0!important;background:transparent!important;padding:0!important}
html body.st.dash aside.r details:last-child{border-bottom:0!important}
html body.st.dash aside.r summary{list-style:none;display:flex!important;align-items:center;gap:8px;padding:11px 14px!important;font-size:13px!important;font-weight:600!important;text-transform:none!important;letter-spacing:0!important;color:var(--ink)!important;cursor:pointer;background:transparent!important;border:0!important;margin:0!important}
html body.st.dash aside.r summary::-webkit-details-marker{display:none}html body.st.dash aside.r summary::marker{content:''}
html body.st.dash aside.r summary:after{content:'\\203A';margin-left:auto;color:var(--dim);transition:transform .15s;font-size:15px}html body.st.dash aside.r details[open]>summary:after{transform:rotate(90deg)}
html body.st.dash aside.r details[open]>summary{border-bottom:1px solid var(--line)!important}
html body.st.dash aside.r details>*:not(summary){margin-left:14px!important;margin-right:14px!important}html body.st.dash aside.r details[open]{padding-bottom:12px!important}html body.st.dash aside.r details[open]>summary+*{margin-top:12px!important}
html body.st.dash aside.r summary .pill{font-size:11px;padding:2px 7px;border-radius:20px;background:var(--soft);color:var(--tint);font-weight:500}
html body.st.dash aside.r label{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px!important;color:var(--ink)!important;margin:0 0 7px!important}
html body.st.dash aside.r input:not([type=checkbox]):not([type=range]):not([type=color]):not(.hex),html body.st.dash aside.r select,html body.st.dash aside.r textarea,html body.st.dash #drawer#drawer input:not([type=checkbox]):not([type=color]):not(.hex),html body.st.dash #drawer#drawer select{background:var(--raise)!important;border:1px solid var(--line)!important;border-radius:8px!important;color:var(--ink)!important;min-height:30px;padding:4px 9px!important;font-size:12.5px!important}
html body.st.dash aside.r input:focus,html body.st.dash aside.r select:focus,html body.st.dash aside.r textarea:focus{border-color:var(--ui)!important;outline:none}
html body.st.dash aside.r button.sw{display:none!important}
html body.st.dash aside.r button:not(.sw):not(.pri),html body.st.dash #drawer#drawer button:not(.pri){background:var(--raise)!important;border:1px solid var(--line)!important;border-radius:8px!important;color:var(--ink)!important}
html body.st.dash aside.r button:not(.sw):not(.pri):hover,html body.st.dash #drawer#drawer button:not(.pri):hover{border-color:var(--ui)!important}
html body.st.dash aside.r .hint{margin-bottom:8px}
html body.st.dash .ctxm .hexRow{padding:6px 4px 2px}html body.st.dash .ctxm .hexRow .cf{width:100%}html body.st.dash .ctxm .hexRow .cf input.hex{flex:1}
html body.st.dash #aiDock#aiDock .aiHd{border-bottom:1px solid var(--line)}html body.st.dash #aiDock#aiDock textarea{background:var(--raise)!important;border:1px solid var(--line)!important;border-radius:8px!important;color:var(--ink)!important}
html body.st.dash #aiDock#aiDock .pri,html body.st.dash .pri{background:var(--ui)!important;color:var(--on)!important;border:0!important}

html body.st.dash aside.r#side#side summary,html body.st.dash aside.r#side#side summary *{text-transform:none!important;letter-spacing:0!important}
html body.st.dash aside.r#side#side summary span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px}
html body.st.dash aside.r#side#side input[type=checkbox]{-webkit-appearance:none;appearance:none;width:30px;height:17px;border-radius:9px;margin:0;cursor:pointer;border:1px solid var(--line);background:radial-gradient(circle at 8px 50%,var(--dim) 5px,transparent 5.5px),var(--raise);transition:.15s;flex:none}
html body.st.dash aside.r#side#side input[type=checkbox]:checked{border-color:var(--ui);background:radial-gradient(circle at calc(100% - 8px) 50%,#fff 5px,transparent 5.5px),var(--ui)}
html body.st.dash input[type=range]{accent-color:var(--ui)}
html body.st.dash aside.r#side#side label>select,html body.st.dash aside.r#side#side label>input:not([type=checkbox]):not([type=range]){flex:0 1 160px;min-width:0}
html body.st.dash #top#top button svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block;margin:auto}
html body.st.dash #top#top button{background:var(--raise)!important;border:1px solid var(--line)!important;border-radius:9px!important;color:var(--ink)!important}
html body.st.dash #top#top button.pri{background:var(--ui)!important;color:var(--on)!important;border:0!important}
html body.st.dash #aiDock#aiDock{transform:none}

#dTabs .dmt{min-width:0!important;flex:none!important;margin:0!important}
#dTabs .hint{flex:none}
html body.st.dash aside.r#side#side input[type=checkbox]{background:radial-gradient(circle at 8px 50%,var(--dim) 5px,transparent 5.5px),var(--raise)!important}
html body.st.dash aside.r#side#side input[type=checkbox]:checked{background:radial-gradient(circle at calc(100% - 8px) 50%,#fff 5px,transparent 5.5px),var(--ui)!important}
html body.st.dash aside.r#side#side .dSub{font-size:11.5px;color:var(--dim);margin:14px 0 8px!important;padding-top:12px;border-top:1px solid var(--line)}
html body.st.dash aside.r#side#side .dSub.first{border:0;padding-top:0;margin-top:2px!important}
html body.st.dash #aiDock#aiDock{display:flex!important;flex-direction:column;overflow:hidden}
html body.st.dash #aiDock#aiDock>*{flex:none}html body.st.dash #aiDock#aiDock .aiLog{flex:1 1 auto;min-height:0;overflow:auto}
html body.st.dash #aiDock#aiDock .aiSet.open{max-height:55%;overflow:auto}
html body.st.dash #aiDock#aiDock .aiIdeas{display:none}
html body.st.dash #aiDock#aiDock .aiHd{padding:11px 14px;font-size:13px}
html body.st.dash #aiDock#aiDock .aiTgt button{background:var(--raise)!important;color:var(--dim)!important;border:1px solid var(--line)!important}
html body.st.dash #aiDock#aiDock .aiTgt button.on{background:var(--soft)!important;color:#fff!important}
html body.st.dash #aiDock#aiDock textarea{border-color:var(--line)!important;box-shadow:none!important}

/* inspector grid */
html body.st.dash aside.r#side#side details>label{display:grid!important;grid-template-columns:92px minmax(0,1fr);align-items:center;gap:10px;margin:0 0 8px!important;font-size:12.5px!important;color:var(--ink)!important}
html body.st.dash aside.r#side#side details>label>select,html body.st.dash aside.r#side#side details>label>input:not([type=checkbox]):not([type=color]){width:100%!important;max-width:none!important;flex:none!important}
html body.st.dash aside.r#side#side details>label>input[type=checkbox]{justify-self:end}
html body.st.dash aside.r#side#side details>label>.cf{justify-self:start}
html body.st.dash aside.r#side#side details>label>.row{display:flex!important;align-items:center;gap:6px;min-width:0;margin:0!important;flex-wrap:nowrap!important}
html body.st.dash aside.r#side#side details>label>.row>select{flex:1 1 auto;min-width:0;width:auto!important}
html body.st.dash aside.r#side#side details>label>.row>input[type=range]{flex:1 1 auto;min-width:0;width:auto!important}
html body.st.dash aside.r#side#side details>label>.row>input[type=number]{flex:0 0 58px;width:58px!important;min-width:0}
html body.st.dash aside.r#side#side details>label>.row>.cf{flex:none}
html body.st.dash aside.r#side#side details>label>.row>input[type=checkbox]{flex:none}
html body.st.dash aside.r#side#side input[title="Type or paste a colour code"]{display:none!important}
html body.st.dash aside.r#side#side details>div.row{display:flex!important;align-items:center;gap:6px;margin:0 0 8px!important;flex-wrap:wrap}
html body.st.dash aside.r#side#side details>div.row>.hint{margin:0!important;color:var(--dim)!important;font-size:12px!important}
html body.st.dash aside.r#side#side details>div.row>input[type=number]{flex:1 1 0;min-width:0;width:auto!important}
html body.st.dash aside.r#side#side details>div.row>button{flex:1 1 0;min-width:0;white-space:nowrap;height:30px;padding:0 8px!important;font-size:12px!important}
html body.st.dash aside.r#side#side details>div.row>.hint:first-child:not(:only-child){flex:0 0 auto}
html body.st.dash aside.r#side#side details>div.row>.hint:first-child+button{margin-left:auto}
html body.st.dash aside.r#side#side details>div.row>button.bad{color:#f87171!important}
html body.st.dash aside.r#side#side details>.hint{color:var(--dim)!important;font-size:11.5px!important;line-height:1.45;margin:0 0 8px!important}
html body.st.dash aside.r#side#side details>.row:has(>button.sw){display:none!important}
html body.st.dash aside.r#side#side input[type=number]{text-align:left}
html body.st.dash aside.r#side#side input[type=number]::-webkit-inner-spin-button{opacity:.35}
/* new module popup lives on body */
#dNew{position:fixed!important}
#dTabs .hint{min-width:0;overflow:hidden;text-overflow:ellipsis}
/* AI card */
html body.st.dash #aiDock#aiDock{height:clamp(240px,42vh,380px)!important}
html body.st.dash.aiOpen aside.r#side#side{bottom:calc(clamp(240px,42vh,380px) + 24px)!important}
html body.st.dash #aiDock#aiDock .aiSet label{display:grid!important;grid-template-columns:70px minmax(0,1fr);align-items:center;gap:8px;margin:0 0 6px!important;font-size:12px}
html body.st.dash #aiDock#aiDock .aiSet input,html body.st.dash #aiDock#aiDock .aiSet select{width:100%!important;min-width:0;background:var(--raise)!important;border:1px solid var(--line)!important;border-radius:8px!important;color:var(--ink)!important;height:30px;padding:0 8px!important}
html body.st.dash #aiDock#aiDock .aiSet{padding:10px 14px!important;border-bottom:1px solid var(--line)}
html body.st.dash #aiDock#aiDock .aiLog{padding:10px 14px!important}
html body.st.dash #aiDock#aiDock .aiTgt{display:flex!important;gap:6px;padding:0 14px 8px!important;margin:0!important}html body.st.dash #aiDock#aiDock .aiTgt button{flex:1 1 0;height:28px;font-size:12px!important;border-radius:8px!important}
html body.st.dash #aiDock#aiDock .aiIn{display:flex!important;gap:8px;align-items:stretch;padding:0 14px 14px!important;margin:0!important}
html body.st.dash #aiDock#aiDock .aiIn textarea{flex:1 1 auto;min-width:0;resize:none;height:58px!important;min-height:0!important;padding:8px 10px!important;font-size:12.5px!important;line-height:1.35}
html body.st.dash #aiDock#aiDock .aiIn button{flex:0 0 64px;border-radius:8px!important;height:auto!important}

#dPlus{display:flex!important;align-items:center;justify-content:center;line-height:1!important;padding:0!important;font-size:18px!important}
html body.st.dash #top#top button{display:inline-flex!important;align-items:center;justify-content:center;gap:7px;height:32px;padding:0 12px!important;line-height:1!important}
html body.st.dash #top#top button.ico{width:32px;padding:0!important}
#dVals .vs{-webkit-mask-image:linear-gradient(to right,#000 90%,transparent);mask-image:linear-gradient(to right,#000 90%,transparent)}
`;
  document.head.append(E('style', {}, css));
  document.body.classList.remove('gl'); document.body.classList.add('dash');

  // ---- UI theme colour (separate from the HUD's own colours) ----
  const setUi = v => { v = okHex(v) || DEF; document.body.style.setProperty('--ui', v); try { localStorage.setItem(KEY, v); } catch (e) { } if (window.stSync) stSync(true); };
  let saved = DEF; try { saved = okHex(localStorage.getItem(KEY)) || DEF; } catch (e) { }
  document.body.style.setProperty('--ui', saved);
  const themeIn = E('input', { type: 'color', value: saved, title: 'Editor theme colour' });
  themeIn.addEventListener('input', () => setUi(themeIn.value));
  const theme = E('div', { id: 'dTheme', title: 'Colour of the editor itself. Your HUD colours are set per part.' }, 'Theme', themeIn);
  const brand = document.querySelector('#top .brand'); brand && brand.after(theme);

  // ---- hex colour fields for every colour input ----
  function enhance(inp) {
    if (inp.dataset.cf) return; inp.dataset.cf = '1';
    const w = E('span', { className: 'cf' }); inp.parentNode.insertBefore(w, inp); w.append(inp);
    const t = E('input', { type: 'text', className: 'hex', maxlength: '7', spellcheck: 'false', value: (inp.value || '#000000').toUpperCase() });
    w.append(t); inp._hex = t;
    inp.addEventListener('input', () => { t.value = inp.value.toUpperCase(); w.classList.remove('bad'); });
    const apply = fire => { const v = okHex(t.value); w.classList.toggle('bad', !v && t.value.trim() !== ''); if (!v) return; if (v !== inp.value.toLowerCase()) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); } if (fire) inp.dispatchEvent(new Event('change', { bubbles: true })); };
    t.addEventListener('input', () => apply(false));
    t.addEventListener('change', () => { apply(true); t.value = inp.value.toUpperCase(); });
    t.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') t.blur(); });
    ['mousedown', 'click', 'contextmenu'].forEach(n => t.addEventListener(n, ev => ev.stopPropagation()));
  }
  let pend = 0;
  const scan = () => { pend = 0; document.querySelectorAll('input[type=color]:not([data-cf])').forEach(enhance); };
  new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(scan); }).observe(document.body, { childList: true, subtree: true });
  scan();

  // ---- Add a part (compact) ----
  const adds = E('div', { className: 'adds' });
  [...$i('stTools').querySelectorAll('button')].forEach((b, i) => {
    const ic = (b.querySelector('span') || {}).textContent || '', nm = (b.querySelector('b') || {}).textContent || b.title;
    const isVal = /live value/i.test(b.title);
    adds.append(E('button', { className: 'ad' + (i === 0 ? ' on' : ''), title: b.title, on: { click: ev => {
      ev.stopPropagation();
      if (isVal && window.uxValueMenu) { const r = ev.currentTarget.getBoundingClientRect(); uxValueMenu(r.right + 6, r.top, null); }
      else b.click();
    } } }, E('i', {}, ic), nm.replace(/ \/.*$/, '')));
  });
  const add = E('section', { id: 'dAdd' }, E('div', { className: 'dHd' }, 'Add a part'), adds);
  document.body.append(add);
  const left = $i('stLeft');
  const lyH = [...left.querySelectorAll('.h')].find(x => /layers/i.test(x.textContent)); if (lyH) lyH.classList.add('lyH');
  const fitLeft = () => document.body.style.setProperty('--layTop', (80 + add.offsetHeight + 12) + 'px');
  fitLeft(); window.addEventListener('resize', fitLeft);

  // ---- module tabs + new-module prompt ----
  const main = document.querySelector('main'), stage = $i('stage');
  const tabsBox = E('div', { className: 'dTabsL' });
  const plus = E('button', { id: 'dPlus', title: 'New module' }, '+');
  const pop = E('div', { id: 'dNew' }, E('div', { className: 'ttl' }, 'New module'),
    E('div', { className: 'o', on: { click: () => { closePop(); addModule(blank()); } } }, E('i', {}, '\u25A2'), E('div', {}, E('b', {}, 'Start from scratch'), E('small', {}, 'An empty module to build yourself'))),
    E('div', { className: 'o', on: { click: () => { closePop(); if (window.openCatalog) openCatalog(); } } }, E('i', {}, '\u25A6'), E('div', {}, E('b', {}, 'Open design library'), E('small', {}, 'Pick a ready-made HUD and edit it'))));
  const closePop = () => { pop.classList.remove('open'); plus.classList.remove('open'); };
  plus.addEventListener('click', ev => { ev.stopPropagation(); const open = !pop.classList.contains('open'); pop.classList.toggle('open', open); plus.classList.toggle('open', open); const r = plus.getBoundingClientRect(); pop.style.top = (r.bottom + 8) + 'px'; pop.style.left = Math.max(8, Math.min(r.left - 8, innerWidth - 312)) + 'px'; });
  document.addEventListener('mousedown', ev => { if (!pop.contains(ev.target) && ev.target !== plus) closePop(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closePop(); });
  const hintEl = E('span', { className: 'hint' }, 'Right-click a part for more'); const bar = E('div', { id: 'dTabs' }, tabsBox, plus, hintEl); document.body.append(pop);
  main.insertBefore(bar, main.firstChild);
  const modRow = i => $i('mods').children[i];
  let sig = '';
  function renderTabs(force) {
    const s = cur + '|' + P.modules.map(m => m.name).join('\u0001');
    if (!force && s === sig) return; sig = s; tabsBox.innerHTML = '';
    P.modules.forEach((m, i) => {
      const x = E('button', { className: 'x', title: 'Close and delete module', on: { click: ev => { ev.stopPropagation(); const r = modRow(i), b = r && r.querySelector('.stX'); if (b) b.click(); else if (window.delModule) { cur = i; delModule(); } } } }, '\u2715');
      const t = E('div', { className: 'dmt' + (i === cur ? ' on' : ''), title: m.name + ' (right-click for options)', on: {
        click: () => { cur = i; sel = -1; renderAll(); },
        auxclick: ev => { if (ev.button === 1) x.click(); },
        contextmenu: ev => { ev.preventDefault(); const r = modRow(i); if (r) r.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: ev.clientX, clientY: ev.clientY })); }
      } }, m.name, x);
      tabsBox.append(t);
    });
    const on = tabsBox.querySelector('.dmt.on'); on && on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  // ---- live values strip ----
  const vs = E('div', { className: 'vs' });
  const VV = (typeof VALUES !== 'undefined' ? VALUES : window.VALUES) || {}; const keys = Object.keys(VV);
  keys.slice(0, 14).forEach(k => vs.append(E('code', { title: [].concat(VV[k] || [])[0] + ' (click to add to the selected text)', on: { click: () => insertValue(k) } }, '{' + k + '}')));
  vs.append(E('code', { className: 'more', title: 'All values', on: { click: ev => { const r = ev.currentTarget.getBoundingClientRect(); if (window.uxValueMenu) uxValueMenu(r.left, r.top - 8, sel >= 0 ? sel : null); } } }, 'All values\u2026'));
  const vals = E('div', { id: 'dVals' }, E('span', { className: 't' }, 'Live values'), vs);
  main.append(vals);

  // ---- inspector: cleaner Selected header ----
  function tidySide() {
    document.querySelectorAll('#side > details > summary').forEach(su => {
      if (su.dataset.tidy) return; const tx = su.textContent.trim(); const m = tx.match(/^Selected: (.+)$/);
      if (m) { su.dataset.tidy = 1; const e = M() && M().elements[sel]; su.textContent = ''; su.append(E('span', {}, e ? elLabel(e) : 'Selected'), E('span', { className: 'pill' }, m[1])); }
    });
  }
  const GROUPS = [[/^(x|position)$/i, 'Position and size'], [/^(text|label|value|image|texture)$/i, 'Content'], [/^(colour|color|fill)$/i, 'Style'], [/^(rules?|when|light up)/i, 'Rules']];
  function subLabels() {
    const d = document.querySelector('#side > details'); if (!d || !d.open || d.querySelector('.dSub')) return;
    const done = new Set(); let first = true;
    [...d.children].forEach(ch => { if (ch.tagName === 'SUMMARY') return; const lab = (ch.matches('label') ? ch : ch.querySelector('label')); if (!lab) return;
      const tx = (lab.firstChild && lab.firstChild.nodeType === 3 ? lab.firstChild.textContent : lab.textContent).trim();
      const g = GROUPS.find(([re, n]) => !done.has(n) && re.test(tx)); if (!g) return; done.add(g[1]);
      ch.before(E('div', { className: 'dSub' + (first ? ' first' : '') }, g[1])); first = false; });
  }
  new MutationObserver(() => { tidySide(); subLabels(); }).observe(document.getElementById('side'), { childList: true, subtree: true }); subLabels();
  new MutationObserver(tidySide).observe($i('side'), { childList: true, subtree: true }); tidySide();

  // ---- keep things in sync ----
  const ICO = { undo: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>', search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>', ai: '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>', project: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>', redo: '<svg viewBox="0 0 24 24"><path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/></svg>' };
  function icons() { document.querySelectorAll('#top button').forEach(b => { const t = (b.title || b.getAttribute('aria-label') || '').toLowerCase(); const k = t.startsWith('undo') ? 'undo' : t.startsWith('redo') ? 'redo' : ''; if (k) { b.classList.add('ico'); if (!b.querySelector('svg')) b.innerHTML = ICO[k]; return; }
      const kk = t.startsWith('search') ? ['search', 'Search'] : t.startsWith('ai coder') ? ['ai', 'AI coder'] : t.startsWith('pack folder') ? ['project', 'Project'] : null;
      if (kk && !b.querySelector('svg')) b.innerHTML = ICO[kk[0]] + '<span>' + kk[1] + '</span>'; }); }
  try { if (P.theme && String(P.theme.accent || '').toLowerCase() === '#a2ef44') { P.theme.accent = THEME_DEF.accent; changed(true); } } catch (e) { }
  function tick() {
    hintEl.style.display = (tabsBox.scrollWidth + plus.offsetWidth + 230 < bar.clientWidth) ? '' : 'none';
    icons();
    renderTabs();
    document.querySelectorAll('input[type=color][data-cf]').forEach(inp => { const t = inp._hex; if (t && document.activeElement !== t) { const v = inp.value.toUpperCase(); if (t.value !== v) t.value = v; } });
    if (document.activeElement !== themeIn._hex) { const v = document.body.style.getPropertyValue('--ui').trim(); if (v && themeIn.value !== v) themeIn.value = v; }
  }
  setInterval(tick, 250); renderTabs(true);
  // AI coder card open by default
  setTimeout(() => { try { if (!document.body.classList.contains('aiOpen')) toggleAI(true); const sb = document.querySelector('#aiDock .aiSet'); sb && sb.classList.remove('open'); if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') document.activeElement.blur(); } catch (e) { } }, 400);
})();
