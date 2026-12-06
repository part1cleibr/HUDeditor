// AI coder: type a prompt, it builds or edits modules. Uses your own API key, stored only in this browser.
(function () {
  const F3 = '```';
  const PROV = {
    openai: ['OpenAI', 'https://api.openai.com/v1', 'gpt-4o-mini', true],
    openrouter: ['OpenRouter', 'https://openrouter.ai/api/v1', 'openai/gpt-4o-mini', true],
    anthropic: ['Anthropic (Claude)', 'https://api.anthropic.com', 'claude-sonnet-4-5', true],
    gemini: ['Google Gemini', 'https://generativelanguage.googleapis.com/v1beta/openai', 'gemini-2.5-flash', true],
    ollama: ['Ollama (local, free)', 'http://localhost:11434/v1', 'llama3.1', false],
    custom: ['Other OpenAI-compatible', '', '', true]
  };
  const KEY = 'pbh-ai';
  const cfg = () => { try { return Object.assign({ provider: 'openai', base: PROV.openai[1], model: PROV.openai[2], key: '' }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { provider: 'openai', base: PROV.openai[1], model: PROV.openai[2], key: '' }; } };
  const setCfg = c => localStorage.setItem(KEY, JSON.stringify(c));
  let chat = [], busy = false, target = 'current';

  // ------------------------------------------------------------ what the model needs to know
  function valueList() {
    const V = window.VARS || {};
    const keys = Object.keys(V).length ? Object.keys(V) : Object.keys(VALUES);
    return keys.map(k => '{' + k + '} = ' + ((V[k] || VALUES[k] || [k])[0]) + ((V[k] && V[k][3]) ? ' [' + V[k][3] + ']' : '')).join('\n');
  }
  function texList() {
    const mine = Object.keys(P.textures || {}).map(n => 'user:' + n);
    const mod = Object.keys(window.MOD_TEXTURES || {});
    return mine.concat(mod).join('\n');
  }
  function system() {
    return [
      'You are the coding agent inside "part1cle HUD maker", an editor for Minecraft boat HUD modules for the bb_boat_hud mod (BoatLabs style).',
      'The user describes what they want. You build or edit ONE module and reply with a one or two sentence summary, then exactly one fenced json block.',
      '',
      'Reply format:',
      F3 + 'json',
      '{"action":"module","module":{...module object...}}',
      F3,
      'or, only when the user asks for raw Lua or the current module is raw Lua:',
      F3 + 'json',
      '{"action":"lua","name":"Module name","lua":"...full Lua source..."}',
      F3,
      '',
      'MODULE OBJECT (coordinates are GUI pixels, origin top-left of the module, Minecraft font is 8px tall at scale 1, about 6px per character):',
      '{name, title (header text, "" for none), w, h, scale (1), panel (true = dark rounded background), radius, corners ("all"|"left"|"right"), border (px), borderColor, bar (true = accent strip on the left), show ("boat"|"race"|"always"), elements:[...]}',
      'Colours anywhere: theme keys "ink" (white text), "dim", "muted", "accent" (user accent colour) or "#rrggbb".',
      '',
      'ELEMENT TYPES (later elements draw on top):',
      '- text: {type:"text", x, y, text, color, bold, scale (0.5..4), align ("left"|"center"|"right", x is the anchor), shadow, code}',
      '  text can contain {values}, e.g. "{kmh} KM/H", "P{pos}".',
      '- bar: {type:"bar", x, y, w, h, value (one of: ' + Object.keys(BARS).join(', ') + '), max, color, track ("#ffffff"), trackAlpha (0-100), radius}',
      '- box: {type:"box", x, y, w, h, color, alpha (0-100), radius, corners, border, borderColor, borderAlpha, code}',
      '- button: {type:"button", x, y, w, h, label, color, alpha, radius, corners, border, borderColor, labelColor, bold, scale, lit ("none"|"forward"|"back"|"left"|"right" = key that lights it), litColor, litLabel, code}',
      '- image: {type:"image", x, y, w, h, tex, rot, rotBy (value key or ""), rotMin, rotMax, angMin, angMax, pivX, pivY (pivot in % of size), crop ("none"|"right"|"left"|"down"|"up"), cropBy (value key), cropMax, swaps:[{v (value key), op ("on"|"off"|">"|"<"|"="), n, tex}]}',
      '  rotBy makes a needle: angle goes angMin..angMax as the value goes rotMin..rotMax (0 deg = up, clockwise). crop reveals the texture like the XP bar. swaps change texture, last matching rule wins (w/a/s/d are 1 while pressed).',
      '- dial: {type:"dial", x, y, w, h, value, vmin, vmax, angMin, angMax, count (ticks), major (big tick every N), tickLen, majorLen, tickW, color, labels (numbers on big ticks), labelColor, labelScale, ring, ringColor, needle, needleColor, needleLen, needleW, hub}',
      '',
      'OPTIONAL "code" FIELD (Python-like, runs every frame) on text/box/button:',
      'if {kmh} > 120:',
      '    color = "red"',
      'elif {drift} > 15:',
      '    color = "yellow"',
      'else:',
      '    hide',
      'You may set color, alpha, text (text parts), labelColor (buttons), or write hide. Colour names: red, green, yellow, orange, blue, purple, pink, white, gray, or "#rrggbb". Strings support  "-" in {delta}.',
      '',
      'VALUES you can use as {key}:',
      valueList(),
      '',
      'TEXTURES for image parts (use exactly these ids; prefer none if nothing fits):',
      texList(),
      '',
      'RAW LUA (only for action "lua"): bb_boat_hud runs the file every frame. Globals include speed (m/s), driftAngle, gForce, angularVelocity, fps, ping, pressingForward/Back/Left/Right.',
      'API: renderText(text, argb, shadow, anchor), renderRect(w, h, argb, anchor), renderTexture(path, w, h, anchor), renderTextureCropped(path, w, h, u, v, cw, ch, anchor), offsetPosition(x, y, fn), offsetRotation(deg, fn), offsetScale(sx, sy, fn), renderPlayerHead.',
      'Colours are 0xAARRGGBB, anchors like "TOP_LEFT", "MIDDLE_CENTER", "MIDDLE_RIGHT". Texture paths are relative to textures/bb_boat_hud_modules/.',
      'Example:',
      'renderRect(60, 15, 0x55666666, "MIDDLE_CENTER")',
      'offsetPosition(27, 0, function() renderText(string.format("%d km/h", speed * 3.6), 0xFFFFFFFF, false, "MIDDLE_RIGHT") end)',
      '',
      'RULES: keep every element inside 0..w and 0..h, leave about 6px padding, make text fit its width, use "accent" for highlights so the user colour applies, and make it look clean and premium. When editing, keep what the user did not ask to change. Always return the COMPLETE module.'
    ].join('\n');
  }
  function cleanModule(m) {
    const c = JSON.parse(JSON.stringify(m)); delete c.raw;
    c.elements = (c.elements || []).map(e => { const o = {}; const d = normEl({ type: e.type }); Object.keys(e).forEach(k => { if (k === 'hidden' || k === 'locked') { if (e[k]) o[k] = e[k]; return; } if (JSON.stringify(e[k]) !== JSON.stringify(d[k]) || k === 'type' || k === 'x' || k === 'y') o[k] = e[k]; }); return o; });
    return c;
  }
  function context() {
    const m = M();
    if (target === 'new' || !m) return 'Make a NEW module.';
    if (m.raw) return 'Edit the CURRENT module. It is raw Lua named "' + m.name + '":\n' + F3 + 'lua\n' + m.raw + '\n' + F3;
    return 'Edit the CURRENT module:\n' + F3 + 'json\n' + JSON.stringify(cleanModule(m)) + '\n' + F3;
  }

  // ------------------------------------------------------------ API
  async function callModel(msgs) {
    const c = cfg(), sys = system();
    if (!c.model) throw new Error('Set a model name in AI settings.');
    if (PROV[c.provider] && PROV[c.provider][3] && !c.key) throw new Error('Add your API key in AI settings (the gear icon).');
    const base = (c.base || '').replace(/\/+$/, '');
    if (c.provider === 'anthropic') {
      const r = await fetch(base + '/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: c.model, max_tokens: 8000, system: sys, messages: msgs }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
      return (j.content || []).map(x => x.text || '').join('');
    }
    const hd = { 'content-type': 'application/json' };
    if (c.key) hd.authorization = 'Bearer ' + c.key;
    if (c.provider === 'openrouter') { hd['HTTP-Referer'] = location.origin && location.origin !== 'null' ? location.origin : 'https://github.com/part1cleibr/HUDeditor'; hd['X-Title'] = 'part1cle HUD maker'; }
    const r = await fetch(base + '/chat/completions', { method: 'POST', headers: hd, body: JSON.stringify({ model: c.model, temperature: 0.4, messages: [{ role: 'system', content: sys }].concat(msgs) }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || ('HTTP ' + r.status));
    return (((j.choices || [])[0] || {}).message || {}).content || '';
  }

  // ------------------------------------------------------------ apply
  function parse(txt) {
    const blocks = [...txt.matchAll(/```([a-z]*)\s*\n([\s\S]*?)```/gi)];
    const js = blocks.filter(b => !b[1] || /json/i.test(b[1])).pop();
    let obj = null;
    if (js) { try { obj = JSON.parse(js[2]); } catch (e) { } }
    if (!obj) { const a = txt.indexOf('{'), b = txt.lastIndexOf('}'); if (a >= 0 && b > a) { try { obj = JSON.parse(txt.slice(a, b + 1)); } catch (e) { } } }
    if (!obj) { const lua = blocks.filter(b => /lua/i.test(b[1])).pop(); if (lua) obj = { action: 'lua', lua: lua[2] }; }
    if (obj && !obj.action) obj = obj.elements ? { action: 'module', module: obj } : obj.lua ? Object.assign({ action: 'lua' }, obj) : obj;
    const say = txt.replace(/```[\s\S]*?```/g, '').trim();
    return { obj, say };
  }
  function apply(obj) {
    let m;
    if (obj.action === 'lua') m = { name: obj.name || (M() && target !== 'new' ? M().name : 'AI module'), raw: String(obj.lua || ''), w: 80, h: 30, panel: false, bar: false, elements: [] };
    else if (obj.module) { m = obj.module; m.elements = Array.isArray(m.elements) ? m.elements : []; delete m.raw; }
    else throw new Error('The reply had no module in it.');
    commit();
    if (target === 'new' || !M()) P.modules.push(norm(m)), cur = P.modules.length - 1;
    else { const keepName = !m.name; P.modules[cur] = norm(Object.assign({}, m, keepName ? { name: M().name } : {})); }
    sel = -1; save(); renderAll(); commit();
    return m;
  }
  let probe = null;
  function testModule() {
    if (!window.LuaPrev || !LuaPrev.ok) return null;
    if (!probe) { probe = h('canvas', { style: 'position:fixed;left:-9999px;top:0;width:200px;height:120px' }); document.body.append(probe); }
    try { return LuaPrev.renderFit(LuaPrev.engineFor(genLua(M())), probe, 1, { pad: 4, maxScale: 2 }) || null; } catch (e) { return e.message; }
  }

  async function send(text) {
    if (busy || !text.trim()) return;
    busy = true; ui();
    add('user', text);
    chat.push({ role: 'user', content: context() + '\n\nRequest: ' + text });
    const think = add('bot', '', true);
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const reply = await callModel(chat.slice(-12));
        chat.push({ role: 'assistant', content: reply });
        const { obj, say } = parse(reply);
        if (!obj) { think.remove(); add('bot', say || reply); break; }
        let err = null;
        try { apply(obj); } catch (e) { err = e.message; }
        if (!err) err = testModule();
        if (err && attempt < 2) {
          think.querySelector('.t').textContent = 'Fixing an error: ' + String(err).slice(0, 90);
          chat.push({ role: 'user', content: 'That failed with: ' + err + '\nFix it and return the complete corrected reply in the same format.' });
          target = 'current';
          continue;
        }
        think.remove();
        const b = add('bot', (say || 'Done.') + (err ? '\n\nStill erroring: ' + err : ''));
        b.append(h('div', { className: 'aiAct' }, h('span', { className: 'ok' }, err ? 'Applied with errors' : 'Applied to ' + M().name), h('button', { className: 'sm', on: { click: () => undo() } }, 'Undo')));
        target = 'current'; syncTarget();
        break;
      }
    } catch (e) {
      think.remove();
      add('err', e.message + (/Failed to fetch/i.test(e.message) ? '\nThe request was blocked. Check the address, your internet, or for Ollama start it with OLLAMA_ORIGINS=*' : ''));
      chat.pop();
    }
    busy = false; ui();
  }

  // ------------------------------------------------------------ UI
  let dock, log, ta, sendB, setBox;
  function add(who, text, loading) {
    const d = h('div', { className: 'aiMsg ' + who }, h('div', { className: 't' }, loading ? 'Thinking...' : text));
    if (loading) d.classList.add('loading');
    log.append(d); log.scrollTop = log.scrollHeight; return d;
  }
  function ui() { if (!sendB) return; sendB.disabled = busy; sendB.textContent = busy ? '...' : 'Send'; ta.disabled = busy; }
  function syncTarget() { dock.querySelectorAll('.aiTgt button').forEach(b => b.classList.toggle('on', b.t === target)); }
  function settings() {
    const c = cfg();
    const sel2 = h('select', {}, ...Object.entries(PROV).map(([k, v]) => h('option', { value: k }, v[0])));
    sel2.value = c.provider;
    const base = h('input', { value: c.base, placeholder: 'https://.../v1' }), model = h('input', { value: c.model, placeholder: 'model name' }), key = h('input', { type: 'password', value: c.key, placeholder: 'API key' });
    sel2.onchange = () => { const p = PROV[sel2.value]; base.value = p[1]; model.value = p[2]; };
    const saveB = h('button', { className: 'pri sm', on: { click: () => { setCfg({ provider: sel2.value, base: base.value.trim(), model: model.value.trim(), key: key.value.trim() }); setBox.classList.remove('open'); window.uxToast && uxToast('AI settings saved'); } } }, 'Save');
    setBox.innerHTML = '';
    setBox.append(h('label', {}, 'Service', sel2), h('label', {}, 'Address', base), h('label', {}, 'Model', model), h('label', {}, 'API key', key),
      h('div', { className: 'hint' }, 'Your key is saved only in this browser and sent only to the service you pick. It is never put in your project file or the zip.'),
      h('div', { className: 'row', style: 'justify-content:flex-end;margin-top:6px' }, h('button', { className: 'sm', on: { click: () => setBox.classList.remove('open') } }, 'Cancel'), saveB));
  }
  function build() {
    log = h('div', { className: 'aiLog' });
    ta = h('textarea', { placeholder: 'Describe a HUD... e.g. "a round speedometer with a needle that turns red above 120 km/h"', rows: 3 });
    sendB = h('button', { className: 'pri', on: { click: () => { const v = ta.value; ta.value = ''; send(v); } } }, 'Send');
    ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); sendB.click(); } ev.stopPropagation(); });
    setBox = h('div', { className: 'aiSet' });
    const tg = h('div', { className: 'aiTgt' }, h('button', { t: 'current', on: { click: () => { target = 'current'; syncTarget(); } } }, 'Edit this module'), h('button', { t: 'new', on: { click: () => { target = 'new'; syncTarget(); } } }, 'New module'));
    const ideas = ['A clean speedometer with a speed bar', 'WASD keys that light up when pressed', 'An analogue dial for drift angle', 'Race card with position, lap and gap', 'Make the colours match my accent and add a border'];
    dock = h('div', { id: 'aiDock' },
      h('div', { className: 'aiHd' }, h('b', {}, '\u2726 AI coder'), h('span', { style: 'flex:1' }),
        h('button', { className: 'sm ghost', title: 'New chat', on: { click: () => { chat = []; log.innerHTML = ''; hello(); } } }, 'New chat'),
        h('button', { className: 'sm ghost', title: 'AI settings', on: { click: () => { settings(); setBox.classList.toggle('open'); } } }, '\u2699'),
        h('button', { className: 'sm ghost', title: 'Close', on: { click: () => toggleAI(false) } }, '\u2715')),
      setBox, log,
      h('div', { className: 'aiIdeas' }, ...ideas.map(s => h('button', { className: 'chip', on: { click: () => { ta.value = s; ta.focus(); } } }, s))),
      tg, h('div', { className: 'aiIn' }, ta, sendB));
    document.body.append(dock);
    hello(); syncTarget();
  }
  function hello() {
    const c = cfg();
    add('bot', 'Tell me what to build or change and I will code it straight into the editor. Undo always works.' + (PROV[c.provider][3] && !c.key ? '\n\nFirst, click \u2699 and add an API key.' : ''));
  }
  window.toggleAI = function (on) {
    if (!dock) build();
    on = on === undefined ? !dock.classList.contains('open') : on;
    dock.classList.toggle('open', on);
    document.body.classList.toggle('aiOpen', on);
    if (on) { if (PROV[cfg().provider][3] && !cfg().key) { settings(); setBox.classList.add('open'); } setTimeout(() => ta.focus(), 50); }
  };
  window.aiSend = t => { toggleAI(true); send(t); };
  document.addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'i') { ev.preventDefault(); toggleAI(); } });
})();
