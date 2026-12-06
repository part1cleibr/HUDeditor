// Original bb_boat_hud Lua designs, added as-is to "Start from a design".
// Data comes from lua_designs.js (generated from bb_boat_hud_modules).
(function () {
  if (typeof LUA_DESIGNS === 'undefined' || !LUA_DESIGNS.length) return;
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s+/g, '')), c => c.charCodeAt(0)));
  const og = h('optgroup', { label: 'Original Lua designs (exported as-is)' });
  LUA_DESIGNS.forEach(([path, b64]) => {
    const key = 'lua:' + path, base = path.replace(/\.lua$/, '');
    let raw = null;
    TEMPLATES[key] = ['Lua: ' + base, () => {
      if (raw === null) raw = dec(b64);
      return {
        name: base.replace(/\//g, ' '), raw: raw, rawPath: path,
        w: 160, h: 30, panel: true, bar: true, show: 'always',
        elements: [
          T(6, 6, 'Lua: ' + base, { bold: true, color: 'accent' }),
          T(6, 17, 'Original design, shows in game', { color: 'muted' })
        ]
      };
    }];
    og.append(h('option', { value: key }, base));
  });
  $('tplSel').append(og);
  const _g = genLua;
  genLua = function (m) { return m && m.raw ? m.raw : _g.apply(this, arguments); };
})();
