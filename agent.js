// AI coder: type a prompt, it builds or edits modules. Uses your own API key, stored only in this browser.
(function () {
  const F3 = '```';
  const PROV = {
    openai: ['OpenAI', 'https://api.openai.com/v1', 'gpt-4o-mini', true],
    openrouter: ['OpenRouter', 'https://openrouter.ai/api/v1', 'openai/gpt-4o-mini', true],
    anthropic: ['Anthropic (Claude)', 'https://api.anthropic.com', 'claude-sonnet-4-5', true],
    gemini: ['Google Gemini (free key, can see images, recommended)', 'https://generativelanguage.googleapis.com/v1beta/openai', 'gemini-2.5-flash', true],
    groq: ['Groq (free key, can see images)', 'https://api.groq.com/openai/v1', 'meta-llama/llama-4-scout-17b-16e-instruct', true],
    ollama: ['Ollama (local, free)', 'http://localhost:11434/v1', 'llama3.1', false],
    custom: ['Other OpenAI-compatible', '', '', true]
  };
  const KEY = 'pbh-ai';
  const GETKEY = { gemini: 'https://aistudio.google.com/apikey', groq: 'https://console.groq.com/keys', openrouter: 'https://openrouter.ai/keys', openai: 'https://platform.openai.com/api-keys', anthropic: 'https://console.anthropic.com/settings/keys', ollama: 'https://ollama.com/download' };
  const cfg = () => { try { return Object.assign({ provider: 'gemini', base: PROV.gemini[1], model: PROV.gemini[2], key: '', vision: true }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { provider: 'gemini', base: PROV.gemini[1], model: PROV.gemini[2], key: '', vision: true }; } };
  const setCfg = c => localStorage.setItem(KEY, JSON.stringify(c));
  let chat = [], busy = false, target = 'current';
  window.aiNeedsKey = () => { const c = cfg(); return !!(PROV[c.provider] && PROV[c.provider][3] && !c.key); };
  window.aiAsk = (t, d) => { if (!dock) build(); target = 'current'; try { syncTarget(); } catch (e) { } send(t, d); };
  window.aiSettings = () => { if (!dock) build(); settings(); setBox.classList.add('open'); };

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
  function toAnthropic(m) {
    if (!Array.isArray(m.content)) return m;
    return { role: m.role, content: m.content.map(p => p.type === 'image_url' ? { type: 'image', source: { type: 'base64', media_type: 'image/png', data: p.image_url.url.split(',')[1] } } : p) };
  }
  async function listModels(base, key, provider) {
    base = (base || '').replace(/\/+$/, ''); if (!base) throw new Error('Set the address first.');
    const hd = {}; if (key) { if (provider === 'anthropic') { hd['x-api-key'] = key; hd['anthropic-version'] = '2023-06-01'; hd['anthropic-dangerous-direct-browser-access'] = 'true'; } else hd.authorization = 'Bearer ' + key; }
    const r = await fetch(base + (provider === 'anthropic' ? '/v1/models' : '/models'), { headers: hd });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Key rejected' : 'HTTP ' + r.status);
    const j = await r.json();
    const ids = (j.data || j.models || []).map(m => String(m.id || m.name || '').replace(/^models\//, '')).filter(Boolean);
    return [...new Set(ids)].filter(id => !/embed|tts|whisper|imagen|veo|aqa|guard/i.test(id)).sort((x, y) => y.localeCompare(x, undefined, { numeric: true }));
  }
  async function callModel(msgs) {
    const c = cfg(), sys = system();
    if (!c.model) throw new Error('Set a model name in AI settings.');
    if (PROV[c.provider] && PROV[c.provider][3] && !c.key) throw new Error('Add your API key in AI settings (the gear icon).');
    const base = (c.base || '').replace(/\/+$/, '');
    if (c.provider === 'anthropic') {
      const r = await fetch(base + '/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: c.model, max_tokens: 8000, system: sys, messages: msgs.map(toAnthropic) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
      return (j.content || []).map(x => x.text || '').join('');
    }
    const hd = { 'content-type': 'application/json' };
    if (c.key) hd.authorization = 'Bearer ' + c.key;
    if (c.provider === 'openrouter') { hd['HTTP-Referer'] = location.origin && location.origin !== 'null' ? location.origin : 'https://github.com/part1cleibr/HUDeditor'; hd['X-Title'] = 'part1cle HUD maker'; }
    const send = model => fetch(base + '/chat/completions', { method: 'POST', headers: hd, body: JSON.stringify({ model, temperature: 0.4, messages: [{ role: 'system', content: sys }].concat(msgs) }) });
    const errText = j => { const e = Array.isArray(j) ? (j[0] || {}).error : j.error; return e ? (e.message || (typeof e === 'string' ? e : JSON.stringify(e))) : ''; };
    let r = await send(c.model), j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = errText(j);
      if (r.status === 404 || /not found|does not exist|decommission|deprecat|no longer/i.test(m)) { setTimeout(() => window.aiSettings && window.aiSettings(), 50); throw new Error('The model "' + c.model + '" was not found. AI settings is open: choose a model from the Model list, then Save.' + (m ? '\n' + m : '')); }
      if (r.status === 401 || r.status === 403) throw new Error('HTTP ' + r.status + ': the API key was rejected. Check it in AI settings.' + (m ? '\n' + m : ''));
      if (r.status === 429) throw new Error('HTTP 429: too many requests for this free key. Wait a minute and try again.' + (m ? '\n' + m : ''));
      throw new Error(m || ('HTTP ' + r.status));
    }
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

  // ------------------------------------------------------------ visual self check
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  async function snapshot() {
    await frame();
    const src = document.getElementById('cv'); if (!src || !src.width) return null;
    const k = Math.min(1, 1024 / Math.max(src.width, src.height));
    const c = document.createElement('canvas'); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
    const g = c.getContext('2d'); g.fillStyle = '#5b6b7d'; g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    return { url: c.toDataURL('image/png'), zoom: Math.round((+(document.getElementById('zoom') || {}).value || 1) * (M().scale || 1) * k * 100) / 100 };
  }
  function visPrompt(req, zoom) {
    return ['VISUAL CHECK. This image is a screenshot of the module you just made, drawn by the editor with demo values, over a grey stand-in for the game world.',
      'Each GUI pixel is about ' + zoom + ' image pixels. The dashed line is the module bounds (w x h). Text uses the Minecraft font.',
      'The user asked for: "' + req + '"',
      'Look carefully for: overlapping or clipped text, parts outside the dashed bounds, uneven padding or misalignment, text too long for its space, poor contrast, things the user asked for that are missing, and anything that looks cheap.',
      'If it already looks right, reply with LOOKS_GOOD on the first line and one short sentence, and no json.',
      'Otherwise reply with one sentence naming what you fixed, then the COMPLETE corrected reply in the same json format as before.'].join('\n');
  }
  async function visualCheck(req, think, lastObj) {
    const notes = []; let shot = null;
    for (let round = 0; round < 2; round++) {
      think.querySelector('.t').textContent = round ? 'Checking the fix...' : 'Looking at the result...';
      try { shot = await snapshot(); } catch (e) { shot = null; }
      if (!shot) break;
      const vmsg = { role: 'user', content: [{ type: 'text', text: visPrompt(req, shot.zoom) }, { type: 'image_url', image_url: { url: shot.url } }] };
      let vr;
      try { vr = await callModel(chat.slice(-11).concat([vmsg])); }
      catch (e) { notes.push('Visual check skipped (' + String(e.message).slice(0, 120) + '). Pick a model that can see images, like Gemini or Groq.'); break; }
      chat.push({ role: 'user', content: '[A screenshot of the rendered module was shown to you for a visual check]' });
      chat.push({ role: 'assistant', content: vr });
      const p = parse(vr);
      if (/^\s*LOOKS_GOOD/i.test(vr) || !p.obj) { notes.push(round ? 'Checked again, looks right now.' : 'Checked the render, looks right.'); break; }
      think.querySelector('.t').textContent = 'Fixing what it saw: ' + (p.say || '').slice(0, 90);
      let err = null; target = 'current';
      try { apply(p.obj); } catch (e) { err = e.message; }
      if (!err) err = testModule();
      if (err) { try { apply(lastObj); } catch (e) { } notes.push('Tried a visual fix but it errored, kept the earlier version.'); break; }
      lastObj = p.obj; notes.push('Saw and fixed: ' + (p.say || 'layout issues'));
    }
    return { notes, shot };
  }

  async function send(text, display) {
    if (busy || !text.trim()) return;
    busy = true; ui();
    add('user', display || text);
    chat.push({ role: 'user', content: context() + '\n\nRequest: ' + text });
    const think = add('bot', '', true);
    let pxB = null; try { if (window.pxBefore) pxB = await window.pxBefore(target); } catch (e) { }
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
        let vis = { notes: [], shot: null };
        if (!err && cfg().vision !== false) vis = await visualCheck(text, think, obj);
        think.remove();
        const b = add('bot', (say || 'Done.') + (err ? '\n\nStill erroring: ' + err : '') + (vis.notes.length ? '\n\n' + vis.notes.join('\n') : ''));
        if (vis.shot) b.append(h('img', { className: 'aiShot', src: vis.shot.url, title: 'What the AI saw' }));
        if (!err && pxB && window.pxEditCard) await window.pxEditCard(b, pxB, say, display || text); else b.append(h('div', { className: 'aiAct' }, h('span', { className: 'ok' }, err ? 'Applied with errors' : 'Applied to ' + M().name), h('button', { className: 'sm', on: { click: () => undo() } }, 'Undo')));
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
  function ui() { document.dispatchEvent(new CustomEvent('aibusy', { detail: busy })); if (!sendB) return; sendB.disabled = busy; sendB.textContent = busy ? '...' : 'Send'; ta.disabled = busy; }
  function syncTarget() { dock.querySelectorAll('.aiTgt button').forEach(b => b.classList.toggle('on', b.t === target)); }
  function settings() {
    const c = cfg();
    const sel2 = h('select', {}, ...Object.entries(PROV).map(([k, v]) => h('option', { value: k }, v[0])));
    sel2.value = c.provider;
    const base = h('input', { value: c.base, placeholder: 'https://.../v1' }), model = h('input', { value: c.model, placeholder: 'Type a model name' }), key = h('input', { type: 'password', value: c.key, placeholder: 'API key' });
    const vis = h('input', { type: 'checkbox' }); vis.checked = c.vision !== false;
    const getKey = h('a', { target: '_blank', rel: 'noopener', className: 'aiGetKey' });
    const setLink = () => { const u = GETKEY[sel2.value]; getKey.style.display = u ? '' : 'none'; getKey.href = u || '#'; getKey.textContent = sel2.value === 'ollama' ? 'Download Ollama' : (sel2.value === 'gemini' || sel2.value === 'groq' ? 'Get a free API key' : 'Get an API key'); };
    setLink();
    const mSel = h('select', { className: 'aiModelSel' }), mLoad = h('button', { className: 'sm aiModelLoad', title: 'Refresh the list of models' }), mNote = h('div', { className: 'hint aiModelNote' });
    mLoad.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
    const OTHER = '__other__';
    const fillModels = (ids, keep) => {
      mSel.innerHTML = '';
      ids.forEach(id => mSel.append(h('option', { value: id }, id)));
      mSel.append(h('option', { value: OTHER }, 'Other (type a name)'));
      const want = keep || model.value;
      if (ids.length && !ids.includes(want)) { mSel.prepend(h('option', { value: '', disabled: true }, 'Choose a model...')); mSel.value = ''; model.style.display = 'none'; return; }
      mSel.value = ids.includes(want) ? want : OTHER;
      if (mSel.value !== OTHER) model.value = mSel.value;
      model.style.display = mSel.value === OTHER ? '' : 'none';
    };
    mSel.onchange = () => { if (mSel.value === OTHER) { model.style.display = ''; model.focus(); } else { model.value = mSel.value; model.style.display = 'none'; } };
    let loadN = 0;
    const loadModels = async () => {
      const n = ++loadN, k = key.value.trim();
      if (PROV[sel2.value] && PROV[sel2.value][3] && !k) { fillModels([]); mNote.textContent = 'Add your API key to see the models you can use.'; return; }
      mNote.textContent = 'Loading models...'; mLoad.disabled = true;
      try { const ids = await listModels(base.value, k, sel2.value); if (n !== loadN) return; fillModels(ids); mNote.textContent = ids.length ? ids.length + ' models available. Pick the one you want.' : 'No models listed. Type a name instead.'; if (ids.length && !ids.includes(c.model) && c.model && sel2.value === c.provider) mNote.textContent = '"' + c.model + '" is not available any more. Pick another model.'; }
      catch (e) { if (n !== loadN) return; fillModels([]); mNote.textContent = 'Could not load the model list (' + e.message + '). Type a model name instead.'; }
      finally { if (n === loadN) mLoad.disabled = false; }
    };
    mLoad.onclick = loadModels; key.addEventListener('change', loadModels); base.addEventListener('change', loadModels);
    fillModels([], c.model);
    sel2.onchange = () => { const p = PROV[sel2.value]; base.value = p[1]; model.value = p[2]; setLink(); loadModels(); };
    const saveB = h('button', { className: 'pri sm', on: { click: () => { if (mSel.value === '') { mNote.textContent = 'Choose a model from the list first.'; mSel.focus(); return; } setCfg({ provider: sel2.value, base: base.value.trim(), model: model.value.trim(), key: key.value.trim(), vision: vis.checked }); setBox.classList.remove('open'); document.dispatchEvent(new CustomEvent('aikey')); window.uxToast && uxToast('AI settings saved'); } } }, 'Save');
    setBox.innerHTML = '';
    setBox.append(h('label', {}, 'Service', sel2), h('label', {}, 'Address', base), h('label', {}, 'API key', key), getKey, h('label', { className: 'aiModelRow' }, 'Model', h('span', { className: 'aiModelBox' }, mSel, mLoad, model)), mNote,
      h('label', { className: 'aiVis' }, vis, 'Visual self-check: the AI looks at a screenshot of what it made and fixes problems (needs a model that can see images)'),
      h('div', { className: 'hint' }, 'Your key is saved only in this browser and sent only to the service you pick. It is never put in your project file or the zip.'),
      h('div', { className: 'row', style: 'justify-content:flex-end;margin-top:6px' }, h('button', { className: 'sm', on: { click: () => setBox.classList.remove('open') } }, 'Cancel'), saveB));
    loadModels();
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

;(function () { const st = document.createElement('style'); st.textContent = '.aiShot{display:block;max-width:100%;margin-top:8px;border:1px solid #2b2b2b;border-radius:4px;image-rendering:pixelated}.aiGetKey{display:inline-block;font-size:12px;color:#4daafc;margin:2px 0 6px;text-decoration:none}.aiGetKey:hover{text-decoration:underline}label.aiVis{display:flex!important;flex-direction:row!important;gap:8px;align-items:flex-start;font-size:12px;line-height:1.4}label.aiVis input{width:auto!important;margin-top:2px}'; document.head.append(st); })();
