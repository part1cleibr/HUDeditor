// Lua preview engine: runs real bb_boat_hud Lua modules in the browser (fengari)
// and draws what they would draw in game. Used by the catalogue thumbnails and the
// main preview, so original designs, presets and texture parts all show for real.
(function () {
  const F = window.fengari;
  const MC = { '0': '000000', '1': '0000AA', '2': '00AA00', '3': '00AAAA', '4': 'AA0000', '5': 'AA00AA', '6': 'FFAA00', '7': 'AAAAAA', '8': '555555', '9': '5555FF', a: '55FF55', b: '55FFFF', c: 'FF5555', d: 'FF55FF', e: 'FFFF55', f: 'FFFFFF' };
  const IMG = {};
  let loaded = 0;
  function texSrc(p) {
    p = String(p || '').replace(/\\/g, '/');
    return (typeof window.userTexture === 'function' && window.userTexture(p)) || (window.MOD_TEXTURES && window.MOD_TEXTURES[p]) || null;
  }
  function img(p) {
    const src = texSrc(p); if (!src) return null;
    let im = IMG[src];
    if (!im) { im = new Image(); im.onload = () => { im.ok = true; loaded++; }; im.src = src; IMG[src] = im; }
    return im;
  }
  function col(n, text) {
    n = Number(n) || 0;
    if (n < 0) n += 4294967296;
    n = Math.floor(n) % 4294967296;
    let a = Math.floor(n / 16777216) & 255;
    const r = (n >>> 16) & 255, g = (n >>> 8) & 255, b = n & 255;
    if (text && a < 4) a = 255;
    return { r, g, b, a: a / 255 };
  }
  const css = c => `rgba(${c.r},${c.g},${c.b},${c.a})`;
  function anchor(a, w, h) {
    a = String(a || 'TOP_LEFT').toUpperCase();
    const x = /LEFT/.test(a) ? 0 : /RIGHT/.test(a) ? -w : -w / 2;
    const y = /TOP/.test(a) ? 0 : /BOTTOM/.test(a) ? -h : -h / 2;
    return [x, y];
  }
  function runs(s, base) {
    const out = []; let c = base, bold = false, cur = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '\u00a7' && i + 1 < s.length) {
        const k = s[++i].toLowerCase();
        if (cur) { out.push({ t: cur, c, b: bold }); cur = ''; }
        if (MC[k]) { const x = MC[k]; c = { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16), a: base.a }; bold = false; }
        else if (k === 'l') bold = true;
        else if (k === 'r') { c = base; bold = false; }
        continue;
      }
      cur += ch;
    }
    if (cur) out.push({ t: cur, c, b: bold });
    return out;
  }
  const fontOk = () => typeof MCF !== 'undefined' && MCF.ready;
  const runW = r => (fontOk() ? mcWidth(r.t, r.b) : r.t.length * 6);

  const PRELUDE = `
unpack = unpack or table.unpack
math.pow = math.pow or function(a, b) return a ^ b end
math.mod = math.mod or math.fmod
table.getn = table.getn or function(t) return #t end
loadstring = loadstring or load
do
  local fmt = string.format
  local INT = { d = true, i = true, x = true, X = true, c = true, o = true }
  string.format = function(f, ...)
    local ok, r = pcall(fmt, f, ...)
    if ok then return r end
    local a = table.pack(...)
    local i = 0
    for spec in (tostring(f):gsub("%%%%", "")):gmatch("%%[-+ #0]*%d*%.?%d*(%a)") do
      i = i + 1
      if INT[spec] and type(a[i]) == "number" and a[i] == a[i] and a[i] ~= math.huge and a[i] ~= -math.huge then a[i] = math.floor(a[i]) end
    end
    return fmt(f, table.unpack(a, 1, a.n))
  end
  local ts = tostring
  tostring = function(v)
    if math.type(v) == "float" and v == math.floor(v) and v > -1e15 and v < 1e15 then return ts(math.floor(v)) end
    return ts(v)
  end
end
playerName = "part1cle"
playerUuid = "00000000-0000-0000-0000-000000000001"
local names = { "Sorbet", "part1cle", "Kairo", "MintyBoat", "Tidal", "Rex_" }
local rows = {}
for i, n in ipairs(names) do
  rows[i] = { position = i, player_name = n, player_uuid = "00000000-0000-0000-0000-00000000000" .. i,
    tt_time = 61234 + i * 731, time_diff_from_first_ms = (i - 1) * 812, laps = 2, checkpoints = 14 - i,
    dnf = false, offline = false, finished = false, ready = true, ghosted = false, in_pit = false,
    team_color_1 = 0xFF3A7BD5, team_color_2 = 0xFFFFFFFF, fastest_lap = (i == 2), improvement = 0,
    attack_mode = false, drs_state = 0, paddle_type = "oak", paddle_durability = 90, event_points = 12 - i,
    event_points_finalist = false, event_points_winner_order = 0 }
end
timingSystemScoreboard = { rows = rows, extra = { total_laps = 5, main_title = "Practice Race", attempts = 3 } }
`;

  function demoValues(t) {
    const fwd = Math.sin(t * 1.5) > -0.45;
    return {
      speed: 22 + 12 * Math.sin(t * 0.7), driftAngle: 25 * Math.sin(t * 1.1), gForce: 1.2 * Math.abs(Math.sin(t * 1.3)),
      angularVelocity: 60 * Math.sin(t * 0.9), fps: 144, ping: 38, xpLevel: 30,
      pressingForward: fwd, pressingBack: !fwd, pressingLeft: Math.sin(t * 2.1) > 0.5, pressingRight: Math.sin(t * 2.1) < -0.5,
      editorMode: true
    };
  }

  function Engine(src) {
    this.err = null; this.ops = []; this.mat = new DOMMatrix(); this.bounds = null;
    if (!F) { this.err = 'Lua engine did not load'; return; }
    const { lua, lauxlib, lualib, to_luastring } = F;
    const L = this.L = lauxlib.luaL_newstate(); lualib.luaL_openlibs(L);
    const self = this;
    const S = i => { lauxlib.luaL_tolstring(L, i); const s = lua.lua_tojsstring(L, -1); lua.lua_pop(L, 1); return s; };
    const N = i => { const v = lua.lua_tonumber(L, i); return typeof v === 'number' && isFinite(v) ? v : 0; };
    const B = i => !!lua.lua_toboolean(L, i);
    const top = () => lua.lua_gettop(L);
    const fnIdx = () => { for (let i = top(); i >= 1; i--) if (lua.lua_type(L, i) === lua.LUA_TFUNCTION) return i; return 0; };
    const withM = (m2, fi) => {
      if (!fi) return 0;
      const prev = self.mat; self.mat = m2;
      try { lua.lua_pushvalue(L, fi); lua.lua_call(L, 0, 0); } finally { self.mat = prev; }
      return 0;
    };
    const reg = (n, fn) => { lua.lua_pushjsfunction(L, fn); lua.lua_setglobal(L, to_luastring(n)); };
    const push = o => { o.m = self.mat; self.ops.push(o); if (self.ops.length > 40000) throw new Error('too many draw calls'); };
    reg('offsetPosition', () => withM(self.mat.translate(N(1), N(2)), fnIdx()));
    reg('offsetRotation', () => withM(self.mat.rotate(N(1)), fnIdx()));
    reg('offsetScale', () => { const fi = fnIdx(); const sx = N(1), sy = fi > 2 ? N(2) : sx; return withM(self.mat.scale(sx, sy), fi); });
    reg('renderRect', () => { const w = N(1), h = N(2), [x, y] = anchor(S(4), w, h); push({ k: 'rect', x, y, w, h, c: col(N(3)) }); return 0; });
    const textFn = () => {
      const s = S(1), c = col(top() >= 2 ? N(2) : 0xFFFFFFFF, true), sh = top() >= 3 && B(3), rs = runs(s, c);
      const w = rs.reduce((a, r) => a + runW(r), 0), [x, y] = anchor(top() >= 4 ? S(4) : 'TOP_LEFT', w, 8);
      push({ k: 'text', x, y, w, h: 8, rs, sh }); return 0;
    };
    reg('renderText', textFn); reg('renderBoatLabsText', textFn);
    reg('renderTexture', () => { const p = S(1), w = N(2), h = N(3), [x, y] = anchor(S(4), w, h); push({ k: 'tex', p, x, y, w, h }); return 0; });
    reg('renderTextureCropped', () => {
      const p = S(1), w = N(2), h = N(3), [x, y] = anchor(S(8), w, h);
      push({ k: 'crop', p, x, y, w, h, u: N(4), v: N(5), cw: N(6), ch: N(7) }); return 0;
    });
    reg('renderPlayerHead', () => {
      let w = 8, h = 8, a = S(2);
      if (top() >= 4 && lua.lua_type(L, 2) === lua.LUA_TNUMBER) { w = N(2); h = N(3); a = S(4); }
      const [x, y] = anchor(a, w, h); push({ k: 'head', x, y, w, h }); return 0;
    });
    ['playSound', 'stopSound'].forEach(n => reg(n, () => 0));
    reg('print', () => 0);
    if (lauxlib.luaL_dostring(L, to_luastring(PRELUDE)) !== 0) { this.err = lua.lua_tojsstring(L, -1); return; }
    if (lauxlib.luaL_loadstring(L, to_luastring(src)) !== 0) { this.err = lua.lua_tojsstring(L, -1); lua.lua_pop(L, 1); return; }
    this.ref = lauxlib.luaL_ref(L, lua.LUA_REGISTRYINDEX);
    this.setG = (k, v) => {
      if (typeof v === 'boolean') lua.lua_pushboolean(L, v);
      else if (typeof v === 'number') lua.lua_pushnumber(L, v);
      else lua.lua_pushstring(L, to_luastring(String(v)));
      lua.lua_setglobal(L, to_luastring(k));
    };
  }
  Engine.prototype.frame = function (t) {
    this.ops = []; this.mat = new DOMMatrix();
    if (this.ref === undefined) return this.ops;
    const { lua } = F, L = this.L, v = demoValues(t || 0);
    for (const k in v) this.setG(k, v[k]);
    try {
      lua.lua_rawgeti(L, lua.LUA_REGISTRYINDEX, this.ref);
      if (lua.lua_pcall(L, 0, 0, 0) !== 0) { this.err = lua.lua_tojsstring(L, -1); lua.lua_pop(L, 1); lua.lua_settop(L, 0); }
      else this.err = null;
    } catch (e) { this.err = String(e && e.message || e); try { lua.lua_settop(L, 0); } catch (_) {} }
    return this.ops;
  };
  function opBounds(ops, b) {
    b = b || { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const o of ops) {
      for (const [px, py] of [[o.x, o.y], [o.x + o.w, o.y], [o.x, o.y + o.h], [o.x + o.w, o.y + o.h]]) {
        const q = o.m.transformPoint(new DOMPoint(px, py));
        if (q.x < b.x0) b.x0 = q.x; if (q.y < b.y0) b.y0 = q.y; if (q.x > b.x1) b.x1 = q.x; if (q.y > b.y1) b.y1 = q.y;
      }
    }
    return b;
  }
  // stable bounds from a few sample frames
  Engine.prototype.getBounds = function () {
    if (this.bounds) return this.bounds;
    let b = null;
    for (const t of [0, 1.1, 2.3, 3.4, 4.6]) b = opBounds(this.frame(t), b);
    if (!isFinite(b.x0)) b = { x0: -40, y0: -10, x1: 40, y1: 10 };
    return (this.bounds = b);
  };
  function checker(g, x, y, w, h) {
    g.fillStyle = 'rgba(255,0,255,.55)'; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y, w / 2, h / 2); g.fillRect(x + w / 2, y + h / 2, w / 2, h / 2);
  }
  // base: DOMMatrix mapping GUI units to canvas pixels, k: pixels per GUI unit
  function paint(g, ops, base, k) {
    g.save(); g.imageSmoothingEnabled = false;
    for (const o of ops) {
      const M = base.multiply(o.m);
      g.setTransform(M);
      if (o.k === 'rect') { if (o.w > 0 && o.h > 0) { g.fillStyle = css(o.c); g.fillRect(o.x, o.y, o.w, o.h); } }
      else if (o.k === 'tex') { const im = img(o.p); if (im && im.ok) g.drawImage(im, o.x, o.y, o.w, o.h); else if (!im) checker(g, o.x, o.y, o.w, o.h); }
      else if (o.k === 'crop') {
        const im = img(o.p);
        if (im && im.ok && o.cw > 0 && o.ch > 0 && o.w > 0 && o.h > 0) {
          const fx = im.naturalWidth / o.w, fy = im.naturalHeight / o.h;
          g.drawImage(im, o.u * fx, o.v * fy, Math.min(o.cw * fx, im.naturalWidth), Math.min(o.ch * fy, im.naturalHeight), o.x + o.u, o.y + o.v, o.cw, o.ch);
        } else if (!im) checker(g, o.x, o.y, o.cw, o.ch);
      }
      else if (o.k === 'head') {
        g.fillStyle = '#7a4d2e'; g.fillRect(o.x, o.y, o.w, o.h); g.fillStyle = '#c99a72'; g.fillRect(o.x, o.y + o.h * 0.3, o.w, o.h * 0.7);
        g.fillStyle = '#3a2a6a'; g.fillRect(o.x + o.w * 0.15, o.y + o.h * 0.5, o.w * 0.2, o.h * 0.12); g.fillRect(o.x + o.w * 0.65, o.y + o.h * 0.5, o.w * 0.2, o.h * 0.12);
      }
      else if (o.k === 'text') {
        g.setTransform(M.scale(1 / k));
        let x = o.x;
        for (const r of o.rs) {
          const w = runW(r);
          if (fontOk()) {
            if (o.sh) mcRun(g, r.t, (x + 1) * k, (o.y + 1) * k, k, css({ r: r.c.r >> 2, g: r.c.g >> 2, b: r.c.b >> 2, a: r.c.a }), r.b);
            mcRun(g, r.t, x * k, o.y * k, k, css(r.c), r.b);
          } else {
            g.font = `${r.b ? 'bold ' : ''}${8 * k}px Consolas,monospace`; g.textBaseline = 'top';
            if (o.sh) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(r.t, (x + 1) * k, (o.y + 1) * k); }
            g.fillStyle = css(r.c); g.fillText(r.t, x * k, o.y * k);
          }
          x += w;
        }
      }
    }
    g.restore();
  }
  // Fit an engine's drawing into a canvas (thumbnails). Returns the error, if any.
  function renderFit(eng, cv, t, opt) {
    opt = opt || {};
    const g = cv.getContext('2d');
    const dpr = window.devicePixelRatio || 1, W = Math.round(cv.clientWidth * dpr) || cv.width, H = Math.round(cv.clientHeight * dpr) || cv.height;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (eng.err && eng.ref === undefined) return eng.err;
    const b = eng.getBounds(), bw = Math.max(1, b.x1 - b.x0), bh = Math.max(1, b.y1 - b.y0), pad = (opt.pad || 8) * dpr;
    let k = Math.min((W - pad * 2) / bw, (H - pad * 2) / bh);
    if (opt.maxScale) k = Math.min(k, opt.maxScale * dpr);
    if (k >= 1) k = Math.floor(k * 2) / 2;
    const ops = eng.frame(t);
    const base = new DOMMatrix().translate(Math.round(W / 2 - (b.x0 + bw / 2) * k), Math.round(H / 2 - (b.y0 + bh / 2) * k)).scale(k);
    paint(g, ops, base, k);
    return eng.err;
  }
  const cache = new Map();
  function engineFor(src) {
    let e = cache.get(src);
    if (!e) { e = new Engine(src); cache.set(src, e); if (cache.size > 120) cache.delete(cache.keys().next().value); }
    return e;
  }
  window.LuaPrev = { ok: !!F, Engine, engineFor, paint, renderFit, demoValues, img, texSrc, loadedCount: () => loaded, forget: src => cache.delete(src) };
})();
