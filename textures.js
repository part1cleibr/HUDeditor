// Textures, image parts, dials and live Lua previews. Loaded after catalog.js.
// Image parts can swap texture on any value, rotate by a value (needles) and crop by a value (XP-bar style).
(function () {
  const TX = () => (P.textures = P.textures || {});
  const fol = () => slug(P.folder || 'part1cle');
  const texPath = id => !id ? '' : id.startsWith('user:') ? fol() + '/' + id.slice(5) + '.png' : id;
  const texName = id => !id ? '(none)' : id.startsWith('user:') ? id.slice(5) : id.replace(/\.png$/i, '');
  window.userTexture = p => { const f = fol() + '/'; if (!p || !p.startsWith(f)) return null; return TX()[p.slice(f.length).replace(/\.png$/i, '')] || null; };
  const has = () => !!window.LuaPrev;
  const texSrc = id => (has() && id ? LuaPrev.texSrc(texPath(id)) : null);
  const texImg = id => (has() && id ? LuaPrev.img(texPath(id)) : null);
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const vnum = (v, k) => { const x = parseFloat(v[k]); return isFinite(x) ? x : 0; };
  const valOpts = () => Object.entries(VALUES).map(([k, d]) => [k, '{' + k + '}  ' + d[0]]);
  const LV = k => '(tonumber(V[' + ls(k) + ']) or 0)';

  // ------------------------------------------------------------ part types
  const IMG_D = { type: 'image', x: 0, y: 0, w: 16, h: 16, tex: '', rot: 0, rotBy: '', rotMin: 0, rotMax: 200, angMin: -135, angMax: 135, pivX: 50, pivY: 50, crop: 'none', cropBy: 'kmh', cropMax: 150, swaps: [] };
  const DIAL_D = { type: 'dial', x: 0, y: 0, w: 60, h: 60, value: 'kmh', vmin: 0, vmax: 200, angMin: -135, angMax: 135, count: 11, major: 2, tickLen: 3, majorLen: 6, tickW: 1, color: 'ink', labels: true, labelColor: 'dim', labelScale: 0.5, ring: false, ringColor: 'muted', needle: true, needleColor: 'accent', needleLen: 24, needleW: 2, hub: true };
  window.IMGP = (x, y, w, h, tex, more) => Object.assign({}, IMG_D, { x, y, w, h, tex, swaps: [] }, more || {});
  window.DIALP = (x, y, w, h, more) => Object.assign({}, DIAL_D, { x, y, w, h }, more || {});
  TYPE_NAME.image = 'Image'; TYPE_NAME.dial = 'Dial';

  const _normEl = normEl;
  normEl = function (e) {
    if (e && (e.type === 'image' || e.type === 'dial')) {
      const r = Object.assign({}, e.type === 'image' ? IMG_D : DIAL_D, e, { hidden: !!e.hidden, locked: !!e.locked });
      if (r.type === 'image') r.swaps = (r.swaps || []).map(s => Object.assign({ v: 'w', op: 'on', n: 0, tex: '' }, s));
      return r;
    }
    return _normEl(e);
  };
  const _fixP = fixProject;
  fixProject = function (p) { const t = p && p.textures; const r = _fixP(p); r.textures = t || r.textures || {}; return r; };
  const _elLabel = elLabel;
  elLabel = function (e) {
    if (e.type === 'image') return texName(e.tex) + (e.rotBy ? '  \u21bb ' + e.rotBy : '') + (e.crop !== 'none' ? '  \u25ad ' + e.cropBy : '') + (e.swaps.length ? '  \u21c4' + e.swaps.length : '');
    if (e.type === 'dial') return 'Dial  {' + e.value + '}';
    return _elLabel(e);
  };

  // ------------------------------------------------------------ state shared by preview and export
  function swapOk(s, v) {
    const x = v[s.v], on = String(x) === '1' || x === true;
    switch (s.op) {
      case 'on': return on; case 'off': return !on;
      case '>': return vnum(v, s.v) > +s.n; case '<': return vnum(v, s.v) < +s.n;
      case '=': return String(x) === String(s.n);
    }
    return false;
  }
  function swapLua(s) {
    const x = 'V[' + ls(s.v) + ']';
    switch (s.op) {
      case 'on': return '(tostring(' + x + ') == "1" or ' + x + ' == true)';
      case 'off': return 'not (tostring(' + x + ') == "1" or ' + x + ' == true)';
      case '>': return '(' + LV(s.v) + ' > ' + num(+s.n || 0) + ')';
      case '<': return '(' + LV(s.v) + ' < ' + num(+s.n || 0) + ')';
      case '=': return '(tostring(' + x + ') == ' + ls(String(s.n)) + ')';
    }
    return 'false';
  }
  function imgState(e, v) {
    let tex = e.tex; (e.swaps || []).forEach(s => { if (s.tex && swapOk(s, v)) tex = s.tex; });
    let ang = +e.rot || 0;
    if (e.rotBy) ang += +e.angMin + (+e.angMax - +e.angMin) * clamp01((vnum(v, e.rotBy) - +e.rotMin) / ((+e.rotMax - +e.rotMin) || 1));
    const f = e.crop === 'none' ? 1 : clamp01(vnum(v, e.cropBy) / (+e.cropMax || 1));
    return { tex, ang, f };
  }
  function cropRect(e, f) {
    const W = e.w, H = e.h; let u = 0, vv = 0, cw = W, ch = H;
    if (e.crop === 'right') cw = Math.floor(W * f + 0.5);
    else if (e.crop === 'left') { cw = Math.floor(W * f + 0.5); u = W - cw; }
    else if (e.crop === 'down') ch = Math.floor(H * f + 0.5);
    else if (e.crop === 'up') { ch = Math.floor(H * f + 0.5); vv = H - ch; }
    return { u, v: vv, cw, ch };
  }
  const isMajor = (e, i) => +e.major > 0 && i % Math.round(+e.major) === 0;
  const dialAng = (e, i, n) => +e.angMin + (+e.angMax - +e.angMin) * (n > 1 ? i / (n - 1) : 0);

  // ------------------------------------------------------------ preview
  function drawImage(e, m, v) {
    const st = imgState(e, v), im = texImg(st.tex);
    const px = e.w * (+e.pivX || 0) / 100, py = e.h * (+e.pivY || 0) / 100;
    ctx.save();
    ctx.translate(OX + (e.x + px) * Z, OY + (e.y + py) * Z);
    if (st.ang) ctx.rotate(st.ang * Math.PI / 180);
    ctx.translate(-px * Z, -py * Z);
    ctx.imageSmoothingEnabled = false;
    if (im && im.ok) {
      const c = cropRect(e, st.f), iw = im.naturalWidth, ih = im.naturalHeight;
      if (c.cw > 0 && c.ch > 0) ctx.drawImage(im, c.u / e.w * iw, c.v / e.h * ih, c.cw / e.w * iw, c.ch / e.h * ih, c.u * Z, c.v * Z, c.cw * Z, c.ch * Z);
    } else {
      ctx.fillStyle = 'rgba(255,0,255,.25)'; ctx.fillRect(0, 0, e.w * Z, e.h * Z);
      ctx.strokeStyle = '#ff00ff'; ctx.lineWidth = 1; ctx.strokeRect(.5, .5, e.w * Z - 1, e.h * Z - 1);
    }
    ctx.restore();
  }
  function drawDial(e, m, v) {
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2, R = Math.min(e.w, e.h) / 2;
    const rot = (a, f) => { ctx.save(); ctx.translate(OX + cx * Z, OY + cy * Z); ctx.rotate(a * Math.PI / 180); f(); ctx.restore(); };
    const fr = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * Z, y * Z, w * Z, h * Z); };
    if (e.ring) { const c = rgba(e.ringColor, 100, m); for (let a = +e.angMin; a <= +e.angMax; a += 3) rot(a, () => fr(0, -R, 1, 1, c)); }
    const n = Math.max(0, Math.round(+e.count)), tw = Math.max(1, Math.round(+e.tickW)), tc = rgba(e.color, 100, m);
    for (let i = 0; i < n; i++) {
      const a = dialAng(e, i, n), mj = isMajor(e, i), L = mj ? +e.majorLen : +e.tickLen;
      if (L > 0) rot(a, () => fr(-Math.floor(tw / 2), -R, tw, L, tc));
      if (e.labels && mj) {
        const sc = +e.labelScale || 0.5, lr = R - +e.majorLen - 4 * sc - 2;
        const val = Math.round(+e.vmin + (+e.vmax - +e.vmin) * (n > 1 ? i / (n - 1) : 0));
        text(String(val), Math.floor(cx + Math.sin(a * Math.PI / 180) * lr + 0.5), Math.floor(cy - Math.cos(a * Math.PI / 180) * lr - 4 * sc + 0.5), rgba(e.labelColor, 100, m), sc, false, 'center', false);
      }
    }
    const nc = rgba(e.needleColor, 100, m);
    if (e.needle) {
      const f = clamp01((vnum(v, e.value) - +e.vmin) / ((+e.vmax - +e.vmin) || 1)), nw = Math.max(1, Math.round(+e.needleW));
      rot(+e.angMin + (+e.angMax - +e.angMin) * f, () => fr(-Math.floor(nw / 2), -+e.needleLen, nw, +e.needleLen, nc));
    }
    if (e.hub) rot(0, () => fr(-1, -1, 3, 3, nc));
  }
  const _drawEl = drawEl;
  drawEl = function (e, m, v, pressed) {
    if (e.type === 'image') return drawImage(e, m, pressed ? Object.assign({}, v, { w: 1 }) : v);
    if (e.type === 'dial') return drawDial(e, m, v);
    return _drawEl(e, m, v, pressed);
  };

  // ------------------------------------------------------------ Lua export
  function imageLua(e, m) {
    const out = ['do', '    local TX = ' + ls(texPath(e.tex))];
    (e.swaps || []).forEach(s => { if (s.tex) out.push('    if ' + swapLua(s) + ' then TX = ' + ls(texPath(s.tex)) + ' end'); });
    const px = e.w * (+e.pivX || 0) / 100, py = e.h * (+e.pivY || 0) / 100, W = num(e.w), H = num(e.h);
    let ang = null;
    if (e.rotBy) ang = `${num(+e.rot || 0)} + ${num(+e.angMin)} + ${num(+e.angMax - +e.angMin)} * clamp((${LV(e.rotBy)} - ${num(+e.rotMin)}) / ${num((+e.rotMax - +e.rotMin) || 1)})`;
    else if (+e.rot) ang = num(+e.rot);
    let draw;
    if (e.crop === 'none' || !e.crop) draw = [`renderTexture(TX, ${W}, ${H}, "TOP_LEFT")`];
    else {
      out.push(`    local F = clamp(${LV(e.cropBy)} / ${num(+e.cropMax || 1)})`);
      const S = {
        right: [`local CW, CH, U, VV = math.floor(${W} * F + 0.5), ${H}, 0, 0`],
        left: [`local CW, CH = math.floor(${W} * F + 0.5), ${H}`, `local U, VV = ${W} - CW, 0`],
        down: [`local CW, CH, U, VV = ${W}, math.floor(${H} * F + 0.5), 0, 0`],
        up: [`local CW, CH = ${W}, math.floor(${H} * F + 0.5)`, `local U, VV = 0, ${H} - CH`]
      }[e.crop] || [];
      draw = S.concat([`if CW > 0 and CH > 0 then renderTextureCropped(TX, ${W}, ${H}, U, VV, CW, CH, "TOP_LEFT") end`]);
    }
    if (!ang) { out.push(`    offsetPosition(${num(e.x)}, ${num(e.y)}, function()`); draw.forEach(s => out.push('        ' + s)); out.push('    end)'); }
    else {
      out.push(`    offsetPosition(${num(e.x + px)}, ${num(e.y + py)}, function()`, `        offsetRotation(${ang}, function()`, `            offsetPosition(${num(-px)}, ${num(-py)}, function()`);
      draw.forEach(s => out.push('                ' + s));
      out.push('            end)', '        end)', '    end)');
    }
    out.push('end');
    return out;
  }
  function dialLua(e, m) {
    const n = Math.max(0, Math.round(+e.count)), R = Math.min(e.w, e.h) / 2, tw = Math.max(1, Math.round(+e.tickW)), nw = Math.max(1, Math.round(+e.needleW));
    const a0 = num(+e.angMin), da = num(+e.angMax - +e.angMin), sc = +e.labelScale || 0.5;
    const out = ['do', `    local F = clamp((${LV(e.value)} - ${num(+e.vmin)}) / ${num((+e.vmax - +e.vmin) || 1)})`,
      `    offsetPosition(${num(e.x + e.w / 2)}, ${num(e.y + e.h / 2)}, function()`];
    if (e.ring) out.push(`        for a = ${a0}, ${num(+e.angMax)}, 3 do offsetRotation(a, function() R(0, ${num(-R)}, 1, 1, ${argb(e.ringColor, 100, m)}) end) end`);
    if (n > 0) {
      out.push(`        for i = 0, ${n - 1} do`,
        `            local a = ${a0} + ${da} * ${n > 1 ? 'i / ' + (n - 1) : '0'}`,
        `            local mj = ${+e.major > 0 ? 'i % ' + Math.round(+e.major) + ' == 0' : 'false'}`,
        `            local L = mj and ${num(+e.majorLen)} or ${num(+e.tickLen)}`,
        `            if L > 0 then offsetRotation(a, function() R(${-Math.floor(tw / 2)}, ${num(-R)}, ${tw}, L, ${argb(e.color, 100, m)}) end) end`);
      if (e.labels) out.push(`            if mj then`,
        `                local lr = ${num(R - +e.majorLen - 4 * sc - 2)}`,
        `                T(math.floor(math.sin(math.rad(a)) * lr + 0.5), math.floor(-math.cos(math.rad(a)) * lr - ${num(4 * sc)} + 0.5), tostring(math.floor(${num(+e.vmin)} + ${num(+e.vmax - +e.vmin)} * ${n > 1 ? 'i / ' + (n - 1) : '0'} + 0.5)), ${argb(e.labelColor, 100, m)}, "TOP_CENTER", ${num(sc)}, false)`,
        `            end`);
      out.push('        end');
    }
    if (e.needle) out.push(`        offsetRotation(${a0} + ${da} * F, function() R(${-Math.floor(nw / 2)}, ${num(-e.needleLen)}, ${nw}, ${num(+e.needleLen)}, ${argb(e.needleColor, 100, m)}) end)`);
    if (e.hub) out.push(`        R(-1, -1, 3, 3, ${argb(e.needleColor, 100, m)})`);
    out.push('    end)', 'end');
    return out;
  }
  const _partLua = partLua;
  partLua = function (e, m) {
    if (e.type === 'image') return imageLua(e, m);
    if (e.type === 'dial') return dialLua(e, m);
    return _partLua(e, m);
  };

  // PNGs go into the resource pack next to the Lua
  function b64(src) { const d = atob(String(src).split(',')[1] || ''); const u = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i); return u; }
  const _zip = zip;
  zip = function (files) {
    if (files.length && files[0].name === 'pack.mcmeta') {
      const used = new Set(Object.keys(TX()).map(n => 'user:' + n));
      P.modules.forEach(m => (m.elements || []).forEach(e => { if (e.type === 'image') [e.tex].concat((e.swaps || []).map(s => s.tex)).forEach(t => t && used.add(t)); }));
      used.forEach(id => { const p = texPath(id), src = texSrc(id); if (src) files.push({ name: 'assets/bb_boat_hud/textures/bb_boat_hud_modules/' + p, data: b64(src) }); });
    }
    return _zip(files);
  };

  // ------------------------------------------------------------ importing
  function importPng(cb) {
    const fi = h('input', { type: 'file', accept: 'image/png,image/*', multiple: true });
    fi.onchange = () => {
      [...fi.files].forEach(f => {
        const rd = new FileReader();
        rd.onload = () => {
          let n = slug(f.name.replace(/\.[a-z0-9]+$/i, '')) || 'texture', base = n, i = 2;
          while (TX()[n]) n = base + '_' + i++;
          const im = new Image();
          im.onload = () => {
            let src = rd.result;
            if (!/^data:image\/png/.test(src)) { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); src = c.toDataURL('image/png'); }
            TX()[n] = src;
            const tot = Object.values(TX()).reduce((a, s) => a + s.length, 0);
            if (tot > 3.5e6 && typeof uxToast === 'function') uxToast('Your textures are big (' + Math.round(tot / 1e6) + ' MB). Save the project file so nothing is lost.');
            cb(n, im);
          };
          im.src = rd.result;
        };
        rd.readAsDataURL(f);
      });
    };
    fi.click();
  }
  function fitSize(im) {
    let w = im ? im.naturalWidth : 16, h2 = im ? im.naturalHeight : 16;
    const k = Math.min(1, 96 / Math.max(w, h2)); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h2 * k))];
  }
  function addTexPart(id, im) {
    if (!M()) return;
    im = im || texImg(id);
    const [w, hh] = fitSize(im && im.ok !== false && im.naturalWidth ? im : null);
    addEl(IMGP(PAD, 4, w, hh, id));
  }

  // ------------------------------------------------------------ sidebar
  function thumbOf(id) { const c = h('span', { className: 'texTh' }); const s = texSrc(id); if (s) c.style.backgroundImage = 'url("' + s + '")'; return c; }
  function texPicker(label, o, k) {
    const s = h('select', { style: 'max-width:150px;min-width:0;flex:1' });
    s.append(h('option', { value: '' }, '(none)'));
    const mine = Object.keys(TX());
    if (mine.length) { const g = h('optgroup', { label: 'Your textures' }); mine.forEach(n => g.append(h('option', { value: 'user:' + n }, n))); s.append(g); }
    const groups = {};
    Object.keys(window.MOD_TEXTURES || {}).sort().forEach(p => { const i = p.lastIndexOf('/'); const f = i < 0 ? '(root)' : p.slice(0, i); (groups[f] = groups[f] || []).push(p); });
    Object.keys(groups).forEach(f => { const g = h('optgroup', { label: 'Mod: ' + f }); groups[f].forEach(p => g.append(h('option', { value: p }, p.slice(p.lastIndexOf('/') + 1).replace(/\.png$/i, '')))); s.append(g); });
    s.value = o[k] || '';
    s.onchange = () => { o[k] = s.value; changed(true); };
    const pick = h('button', { className: 'sm', title: 'Browse every texture', on: { click: ev => { ev.preventDefault(); openTexBrowser(id => { o[k] = id; changed(true); }); } } }, '\u25a6');
    const imp = h('button', { className: 'sm', title: 'Import your own PNG', on: { click: ev => { ev.preventDefault(); importPng(n => { o[k] = 'user:' + n; changed(true); }); } } }, 'Import');
    return h('label', {}, label, h('span', { className: 'row', style: 'flex-wrap:nowrap' }, thumbOf(o[k]), s, pick, imp));
  }
  const sub = t => h('div', { className: 'subhd' }, t);
  function tail() {
    return h('div', { className: 'row', style: 'margin-top:8px' }, btn('Duplicate', dupEl), btn('Send back', () => moveEl(-1)), btn('Bring front', () => moveEl(1)), h('button', { className: 'sm bad', on: { click: delEl } }, 'Delete'));
  }
  const _partCard = partCard;
  partCard = function (m, e) {
    if (e.type !== 'image' && e.type !== 'dial') return _partCard(m, e);
    const xi = input(e, 'x', 'number'), yi = input(e, 'y', 'number'); xi.style.width = yi.style.width = '64px';
    const k = [h('div', { className: 'row' }, h('span', { className: 'hint' }, 'X'), xi, h('span', { className: 'hint' }, 'Y'), yi),
      fldR('Width', e, 'w', 1, 256, 1), fldR('Height', e, 'h', 1, 256, 1)];
    if (e.type === 'image') {
      k.push(texPicker('Texture', e, 'tex'),
        h('div', { className: 'row' }, btn('Real size', () => { const im = texImg(e.tex); if (im && im.ok) { e.w = im.naturalWidth; e.h = im.naturalHeight; changed(true); } }),
          btn('Half size', () => { const im = texImg(e.tex); if (im && im.ok) { e.w = Math.max(1, Math.round(im.naturalWidth / 2)); e.h = Math.max(1, Math.round(im.naturalHeight / 2)); changed(true); } }),
          btn('Square', () => { e.h = e.w; changed(true); })),
        sub('Rotate'), fldR('Fixed angle', e, 'rot', -180, 180, 1),
        fld('Turns with', e, 'rotBy', 'select', { options: [['', 'Nothing (fixed)']].concat(valOpts()), rebuild: true }));
      if (e.rotBy) k.push(fld('Value at start', e, 'rotMin', 'number'), fld('Value at end', e, 'rotMax', 'number'),
        fldR('Angle at start', e, 'angMin', -360, 360, 1), fldR('Angle at end', e, 'angMax', -360, 360, 1));
      if (e.rotBy || +e.rot) k.push(fldR('Pivot across %', e, 'pivX', 0, 100, 1), fldR('Pivot down %', e, 'pivY', 0, 100, 1));
      k.push(sub('Crop by a value (like the XP bar)'),
        fld('Crop', e, 'crop', 'select', { options: [['none', 'No crop'], ['right', 'Grow to the right'], ['left', 'Grow to the left'], ['down', 'Grow downwards'], ['up', 'Grow upwards']], rebuild: true }));
      if (e.crop !== 'none') k.push(fld('Crops with', e, 'cropBy', 'select', { options: valOpts() }), fld('Full at', e, 'cropMax', 'number'));
      k.push(sub('Swap texture when...'));
      e.swaps.forEach((s, i) => {
        const vv = input(s, 'v', 'select', { options: valOpts() }); vv.style.width = '100%';
        const op = input(s, 'op', 'select', { options: [['on', 'is on (1)'], ['off', 'is off (0)'], ['>', 'is more than'], ['<', 'is less than'], ['=', 'equals']], rebuild: true });
        const nn = (s.op === 'on' || s.op === 'off') ? null : input(s, 'n', 'text'); if (nn) nn.style.width = '60px';
        k.push(h('div', { className: 'swapRow' }, vv, h('span', { className: 'row' }, op, nn, h('button', { className: 'sm bad', title: 'Remove rule', on: { click: () => { e.swaps.splice(i, 1); changed(true); } } }, '\u2715')), texPicker('use', s, 'tex')));
      });
      k.push(h('div', { className: 'row' }, btn('+ Swap rule', () => { e.swaps.push({ v: 'w', op: 'on', n: 0, tex: e.tex }); changed(true); })),
        h('div', { className: 'hint' }, 'Lower rules win. Tick the key-press box above the preview to test W swaps.'));
    } else {
      k.push(sub('Needle'), fld('Follows', e, 'value', 'select', { options: valOpts() }),
        h('div', { className: 'row' }, h('span', { className: 'hint' }, 'From'), input(e, 'vmin', 'number'), h('span', { className: 'hint' }, 'to'), input(e, 'vmax', 'number')),
        fldR('Start angle', e, 'angMin', -360, 360, 1), fldR('End angle', e, 'angMax', -360, 360, 1),
        fld('Show needle', e, 'needle', 'check'), colFld('Needle colour', e, 'needleColor'), fldR('Needle length', e, 'needleLen', 1, 128, 1), fldR('Needle width', e, 'needleW', 1, 6, 1), fld('Centre dot', e, 'hub', 'check'),
        sub('Ticks'), fldR('Ticks', e, 'count', 0, 61, 1), fldR('Big tick every', e, 'major', 0, 10, 1), fldR('Tick length', e, 'tickLen', 0, 20, 1), fldR('Big tick length', e, 'majorLen', 0, 20, 1), fldR('Tick width', e, 'tickW', 1, 4, 1), colFld('Tick colour', e, 'color'),
        fld('Numbers on big ticks', e, 'labels', 'check'), colFld('Number colour', e, 'labelColor'), fldR('Number size', e, 'labelScale', 0.25, 2, 0.25),
        fld('Arc line', e, 'ring', 'check'), colFld('Arc colour', e, 'ringColor'),
        h('div', { className: 'row' }, h('span', { className: 'hint' }, 'Sweep'),
          btn('270\u00b0', () => { e.angMin = -135; e.angMax = 135; changed(true); }), btn('180\u00b0', () => { e.angMin = -90; e.angMax = 90; changed(true); }), btn('Full', () => { e.angMin = 0; e.angMax = 360; changed(true); })));
    }
    k.push(tail());
    return sect('part', 'Selected: ' + TYPE_NAME[e.type], ...k);
  };
  OPEN.tex = false;
  function texSection() {
    const mine = Object.entries(TX());
    const list = h('div', { className: 'texList' }, ...mine.map(([n, src]) => h('div', { className: 'texItem' },
      h('span', { className: 'texTh', style: 'background-image:url("' + src + '")' }), h('span', { className: 'n' }, n), h('small', {}, Math.round(src.length * 0.75 / 1024) + ' KB'),
      h('button', { className: 'sm', title: 'Add as an image part', on: { click: () => addTexPart('user:' + n) } }, '+'),
      h('button', { className: 'sm bad', title: 'Remove', on: { click: () => { if (confirm('Remove texture ' + n + '?')) { delete TX()[n]; changed(true); } } } }, '\u2715'))));
    return sect('tex', 'Textures', mine.length ? list : h('div', { className: 'hint' }, 'Import PNGs for image parts: a pig in the middle, arrow keys, custom bars, needles. They are packed into the resource pack for you.'),
      h('div', { className: 'row', style: 'margin-top:6px' }, btn('Import PNG...', () => importPng((n, im) => addTexPart('user:' + n, im))), btn('Browse all (' + (Object.keys(window.MOD_TEXTURES || {}).length + mine.length) + ')', () => openTexBrowser(id => addTexPart(id)))));
  }
  const _renderSide = renderSide;
  renderSide = function () {
    _renderSide();
    const S = $('side'); if (!M()) return;
    const add = S.querySelector('.add');
    if (add) add.append(btn('+ Image', () => openTexBrowser(id => addTexPart(id))), btn('+ Dial', () => addEl(DIALP(PAD, 2, 56, 56))));
    S.append(texSection());
  };
  if (typeof UX_KINDS !== 'undefined') UX_KINDS.push(
    ['\u25a7', 'Image / texture', 'Swap, rotate or crop by values', () => IMGP(0, 0, 16, 16, 'hibii/forward_off.png')],
    ['\u25d4', 'Dial', 'Ticks, numbers and a needle', () => DIALP(0, 0, 56, 56)]);

  // ------------------------------------------------------------ texture browser
  let tbOv = null, tbCb = null;
  function openTexBrowser(cb) {
    tbCb = cb;
    if (!tbOv) {
      tbOv = h('div', { id: 'texOv' }, h('div', { id: 'texWin' },
        h('div', { className: 'th' }, h('b', {}, 'Textures'), h('input', { id: 'texQ', placeholder: 'Search textures...' }),
          h('button', { on: { click: () => importPng(n => pickTex('user:' + n)) } }, 'Import PNG...'), h('button', { on: { click: () => tbOv.classList.remove('open') } }, 'Close')),
        h('div', { id: 'texGrid' })));
      document.body.append(tbOv);
      tbOv.addEventListener('mousedown', ev => { if (ev.target === tbOv) tbOv.classList.remove('open'); });
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape') tbOv.classList.remove('open'); });
      $('texQ').addEventListener('input', fillTex);
    }
    fillTex(); tbOv.classList.add('open'); setTimeout(() => $('texQ').focus(), 30);
  }
  function pickTex(id) { tbOv.classList.remove('open'); if (tbCb) tbCb(id); }
  function fillTex() {
    const q = ($('texQ').value || '').toLowerCase(), G = $('texGrid'); G.innerHTML = '';
    const sets = [['Your textures', Object.keys(TX()).map(n => 'user:' + n)]];
    const groups = {};
    Object.keys(window.MOD_TEXTURES || {}).sort().forEach(p => { const i = p.lastIndexOf('/'); const f = i < 0 ? '(root)' : p.slice(0, i); (groups[f] = groups[f] || []).push(p); });
    Object.keys(groups).forEach(f => sets.push([f, groups[f]]));
    sets.forEach(([title, ids]) => {
      ids = ids.filter(id => !q || (title + ' ' + id).toLowerCase().includes(q)); if (!ids.length) return;
      G.append(h('div', { className: 'tg' }, title));
      const row = h('div', { className: 'tr' });
      ids.forEach(id => {
        const t = h('div', { className: 'tc', title: texPath(id), on: { click: () => pickTex(id) } }, thumbOf(id), h('small', {}, texName(id).split('/').pop()));
        const im = texImg(id); if (im) { const sz = h('i', {}); const upd = () => { sz.textContent = im.naturalWidth + '\u00d7' + im.naturalHeight; }; if (im.ok) upd(); else im.addEventListener('load', upd); t.append(sz); }
        row.append(t);
      });
      G.append(row);
    });
    if (!G.children.length) G.append(h('div', { className: 'hint', style: 'padding:20px' }, 'No textures match.'));
  }

  // ------------------------------------------------------------ main preview of original Lua modules
  const _draw = draw;
  draw = function () {
    const m = M();
    if (m && m.raw && has() && LuaPrev.ok) {
      const eng = LuaPrev.engineFor(m.raw);
      cv.style.width = '640px'; cv.style.height = '360px';
      const err = LuaPrev.renderFit(eng, cv, (performance.now() - t0) / 1000, { pad: 16, maxScale: +$('zoom').value || 4 });
      if (err) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ff6b6b'; g.font = '13px Consolas,monospace'; g.fillText(String(err).slice(0, 110), 10, 20); }
      return;
    }
    if (cv.style.width) { cv.style.width = ''; cv.style.height = ''; }
    _draw();
  };

  // ------------------------------------------------------------ catalogue thumbnails that actually run
  const ov = document.getElementById('catOv');
  const vis = new Set(), engs = new WeakMap();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) vis.add(x.target); else vis.delete(x.target); }), { root: document.getElementById('catBody') }) : null;
  function srcFor(k) {
    try { const m = TEMPLATES[k][1](); return m.raw ? m.raw : genLua(norm(m)); } catch (e) { return null; }
  }
  function fillThumbs() {
    if (!has() || !LuaPrev.ok) return;
    document.querySelectorAll('#catBody .catCard').forEach(c => {
      const k = c.dataset.k, th = c.querySelector('.catThumb'); if (!k || !th || th.querySelector('canvas')) return;
      const cvs = h('canvas', { className: 'catCv' }); th.append(cvs); th.classList.add('live');
      engs.set(cvs, { k, eng: null });
      if (io) io.observe(cvs); else vis.add(cvs);
    });
  }
  if (ov) new MutationObserver(() => { if (ov.classList.contains('open')) setTimeout(fillThumbs, 0); }).observe(ov, { attributes: true, attributeFilter: ['class'] });
  setInterval(() => {
    if (!ov || !ov.classList.contains('open') || !has()) return;
    const t = (performance.now() - t0) / 1000;
    vis.forEach(cvs => {
      const d = engs.get(cvs); if (!d) return;
      if (!d.eng) { const s = srcFor(d.k); if (!s) return; d.eng = LuaPrev.engineFor(s); }
      let err = null; try { err = LuaPrev.renderFit(d.eng, cvs, t, { pad: 6, maxScale: 3 }); } catch (x) { err = x.message; }
      const th = cvs.parentNode;
      if (err && th && !th.classList.contains('err')) { th.classList.add('err'); th.title = String(err); }
    });
  }, 100);

  // ------------------------------------------------------------ styles
  document.head.append(h('style', {}, `
.texTh{width:22px;height:22px;flex:none;border-radius:5px;background:#0b0c0f center/contain no-repeat;image-rendering:pixelated;border:1px solid var(--line)}
.texList{display:flex;flex-direction:column;gap:4px}
.texItem{display:flex;align-items:center;gap:6px;padding:4px;border-radius:7px;background:var(--card)}
.texItem .n{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.texItem small{color:var(--dim)}
.subhd{margin:12px 0 4px;font-size:10px;letter-spacing:.09em;text-transform:uppercase;color:var(--acc);font-weight:600}
.swapRow{display:flex;flex-direction:column;gap:4px;padding:6px;border:1px solid var(--line);border-radius:8px;margin-bottom:5px;background:#0003}
#texOv{position:fixed;inset:0;z-index:1200;background:rgba(5,6,8,.72);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center}
#texOv.open{display:flex}
#texWin{width:min(980px,94vw);height:min(720px,90vh);background:var(--panel);border:1px solid var(--line);border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)}
#texWin .th{display:flex;gap:8px;align-items:center;padding:12px 14px;border-bottom:1px solid var(--line)}
#texWin .th b{font-size:15px;margin-right:6px}
#texWin .th input{flex:1}
#texGrid{flex:1;overflow:auto;padding:6px 14px 18px}
#texGrid .tg{margin:14px 0 6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}
#texGrid .tr{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
#texGrid .tc{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;transition:border-color .12s,transform .12s}
#texGrid .tc:hover{border-color:var(--acc);transform:translateY(-1px)}
#texGrid .tc .texTh{width:64px;height:64px;border:none;background-color:transparent;background-image:none}
#texGrid .tc .texTh[style]{background-color:#0b0c0f}
#texGrid .tc small{font-size:11px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#texGrid .tc i{font-style:normal;font-size:10px;color:var(--dim)}
.catThumb.live{height:96px;background:repeating-conic-gradient(#101116 0 25%,#0c0d11 0 50%) 0 0/16px 16px}
.catThumb.live>*:not(canvas){visibility:hidden}
.catThumb .catCv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.catThumb.err{outline:1px solid #ff6b6b55}
`));

  // ------------------------------------------------------------ texture presets
  TEMPLATES.analog = ['Analogue speedometer', () => ({ name: 'Analogue speedo', w: 72, h: 72, panel: true, radius: 36, bar: false, show: 'boat', elements: [
    DIALP(4, 4, 64, 64, { count: 11, major: 2, labels: true, ring: true, needleLen: 26 }),
    T(36, 50, '{kmh}', 'ink', { align: 'center', bold: true }), T(36, 59, 'km/h', 'dim', { align: 'center', scale: 0.5 })] })];
  TEMPLATES.texspeedo = ['Textured round speedometer', () => ({ name: 'Round speedo', w: 64, h: 64, panel: false, bar: false, show: 'boat', elements: [
    IMGP(0, 0, 64, 64, 'bodkin_boats/round_speedometer/background.png'),
    IMGP(0, 0, 64, 64, 'bodkin_boats/round_speedometer/needle.png', { rotBy: 'kmh', rotMin: 0, rotMax: 200, angMin: -135, angMax: 135 }),
    T(32, 44, '{kmh}', 'ink', { align: 'center', bold: true })] })];
  TEMPLATES.texkeys = ['Arrow keys (textures)', () => ({ name: 'Arrow keys', w: 52, h: 36, panel: true, bar: false, show: 'boat', elements: [
    IMGP(18, 2, 16, 16, 'hibii/forward_off.png', { swaps: [{ v: 'w', op: 'on', n: 0, tex: 'hibii/forward_on.png' }] }),
    IMGP(2, 18, 16, 16, 'hibii/left_off.png', { swaps: [{ v: 'a', op: 'on', n: 0, tex: 'hibii/left_on.png' }] }),
    IMGP(18, 18, 16, 16, 'hibii/back_off.png', { swaps: [{ v: 's', op: 'on', n: 0, tex: 'hibii/back_on.png' }] }),
    IMGP(34, 18, 16, 16, 'hibii/right_off.png', { swaps: [{ v: 'd', op: 'on', n: 0, tex: 'hibii/right_on.png' }] })] })];
  TEMPLATES.texbar = ['Texture speed bar (crops)', () => ({ name: 'Texture bar', w: 90, h: 16, panel: false, bar: false, show: 'boat', elements: [
    IMGP(0, 4, 90, 8, 'hibii/speedometer_empty.png'),
    IMGP(0, 4, 90, 8, 'hibii/speedometer_full.png', { crop: 'right', cropBy: 'kmh', cropMax: 150 })] })];
  TEMPLATES.pigpedal = ['Pedal that lights up / reverses', () => ({ name: 'Pedal', w: 24, h: 24, panel: false, bar: false, show: 'boat', elements: [
    IMGP(0, 0, 24, 24, 'piggle/piggle/acc_input_off.png', { swaps: [{ v: 'w', op: 'on', n: 0, tex: 'piggle/piggle/acc_input_on.png' }, { v: 's', op: 'on', n: 0, tex: 'piggle/piggle/acc_input_reverse.png' }] })] })];
  ['analog', 'texspeedo', 'texkeys', 'texbar', 'pigpedal'].forEach(k => { const o = $('tplSel'); if (o && !o.querySelector('option[value="' + k + '"]')) o.append(h('option', { value: k }, TEMPLATES[k][0])); });

  renderAll();
})();
