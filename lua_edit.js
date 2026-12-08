// Editable versions of the original bb_boat_hud Lua designs.
// Each converter rebuilds a design from normal parts, using the positions, sizes and values from the original .lua.
// Original designs are always turned into editable parts, wherever they come from: Start from a design, the
// catalogue, zip/json import, saved projects and version history. Designs without a converter stay raw Lua.
// Loaded after textures.js (needs IMGP).
(function () {
  if (!window.IMGP) return;
  const sw = (v, tex, op, n) => ({ v, op: op || 'on', n: n || 0, tex });
  const key = (x, y, w, hh, name, v) => IMGP(x, y, w, hh, 'hibii/' + name + '_off.png', { swaps: [sw(v, 'hibii/' + name + '_on.png')] });
  const txt = (x, y, s, o) => T(x, y, s, Object.assign({ shadow: true }, o || {}));
  const C = { align: 'center' };

  // hibii speed bar: crop = speed(m/s) * 2.3 px, capped at 182 px -> full at 79.1 m/s
  const hibiiBar = y => [IMGP(0, y, 182, 5, 'hibii/speedometer_empty.png'),
    IMGP(0, y, 182, 5, 'hibii/speedometer_full.png', { crop: 'right', cropBy: 'ms', cropMax: 79.1 })];
  const volvo = col => () => ({ name: 'volvo_r speedometer ' + col, w: 100, h: 100, panel: false, bar: false, elements: [
    IMGP(7.7, 7.7, 84.6, 84.6, 'volvo_r/speed_gauge_' + col + '.png'),
    // angle = -135 + speed(m/s) * 3.1
    IMGP(0, 0, 100, 100, 'bodkin_boats/round_speedometer/needle.png', { rotBy: 'ms', rotMin: 0, rotMax: 87.1, angMin: -135, angMax: 135 })] });
  const label = (name, text, color) => () => ({ name: name, w: 60, h: 15, panel: false, bar: false, show: 'always', elements: [
    BOX(0, 0, 60, 15, { color: '#666666', alpha: 33, radius: 0 }),
    T(57, 3.5, text, { align: 'right', color: color || '#ffffff' })] });

  // Bodkin diamonds: the original 128-unit diamond is drawn at 0.25 scale = 32px, rotated 45 degrees.
  const diamondBg = (w, h) => IMGP(0, 0, w, h, 'bodkin_boats/diamonds/background.png', { rot: 45 });
  const bodkinDiamond = (name, els) => () => ({ name: name, w: 32, h: 32, panel: false, bar: false, elements: [diamondBg(32, 32)].concat(els) });

  // Piggle / Renokas: 182x26 HUD with a speed bar, steer and throttle inputs, ping icon and labels.
  const pingSwaps = pre => [sw('ping', pre + '/ping_1.png', '<', 1000), sw('ping', pre + '/ping_2.png', '<', 600),
    sw('ping', pre + '/ping_3.png', '<', 300), sw('ping', pre + '/ping_4.png', '<', 150), sw('ping', pre + '/ping_5.png', '<', 11)];
  const piggleLike = (name, pre, acc) => () => ({ name: name, w: 182, h: 26, panel: false, bar: false, elements: [
    IMGP(0, 0, 182, 26, pre + '/background.png'),
    IMGP(0, 0, 182, 5, pre + '/bar_empty.png'),
    IMGP(0, 0, 182, 5, pre + '/bar_full.png', { crop: 'right', cropBy: 'ms', cropMax: 79.1 }),
    IMGP(0, 0, 4, 26, pre + '/steer_input_off.png', { swaps: [sw('a', pre + '/steer_input_on.png')] }),
    IMGP(178, 0, 4, 26, pre + '/steer_input_off.png', { rot: 180, swaps: [sw('d', pre + '/steer_input_on.png')] }),
    IMGP(acc.x, acc.y, acc.w, acc.h, pre + '/acc_input_off.png', { swaps: [sw('w', pre + '/acc_input_on.png'), sw('s', pre + '/acc_input_reverse.png')] }),
    IMGP(16, 16.5, 10, 7, pre + '/ping_0.png', { swaps: pingSwaps(pre) }),
    txt(71, 11, '{mph} mph', { align: 'right' }),
    txt(65, 20, '{ping} ms', { align: 'right' }),
    txt(148, 11, '{drift} \u00b0', { align: 'right' }),
    txt(161, 20, '{fps} FPS', { align: 'right' })] });

  // Round speedometer (bodkin): 80px dial, ticks on a 270 degree arc, needle at 3.75 degrees per m/s.
  const roundSpeedo = (unit, valueKey) => () => ({ name: 'round speedometer ' + unit, w: 80, h: 80, panel: false, bar: false, elements: [
    IMGP(0, 0, 80, 80, 'bodkin_boats/round_speedometer/background.png'),
    DIALP(0, 0, 80, 80, { angMin: 45, angMax: 315, count: 25, major: 0, tickLen: 4, tickW: 1, color: '#ffffff', labels: false, needle: false, hub: false, ring: false }),
    IMGP(0, 0, 80, 80, 'bodkin_boats/round_speedometer/needle.png', { rotBy: 'ms', rotMin: 0, rotMax: 72, angMin: -135, angMax: 135 }),
    txt(40, 64, '{' + valueKey + '} ' + unit, C)] });

  // Scoreboards and timing screens: live rows are not in the editor, so these are static stand-ins with placeholder rows.
  const panelBoard = (name, o) => () => {
    const els = [BOX(0, 0, o.w, o.h, { color: '#141419', alpha: 90, radius: o.radius || 0 }), txt(3, 2, '{event}', { color: '#a2ef44', bold: true })];
    for (let i = 0; i < o.rows; i++) {
      const y = 13 + i * o.rh;
      if (i % 2 === 0) els.push(BOX(0, y - 1, o.w, o.rh, { color: '#ffffff', alpha: 8, radius: 0 }));
      els.push(txt(3, y, String(i + 1), { color: i === 0 ? '#a2ef44' : '#c3c2b7' }), txt(16, y, 'Driver ' + (i + 1), { color: '#c3c2b7' }), txt(o.w - 3, y, '{lap}/{laps}', { align: 'right', color: '#c3c2b7' }));
    }
    return { name: name, w: o.w, h: o.h, panel: false, bar: false, elements: els };
  };
  const broadcastBoard = (name, o) => () => {
    const els = [BOX(0, 0, o.w, 12, { color: '#a2ef44', alpha: 94, radius: 0 }), txt(3, 2, '{event}', { color: '#101014', bold: true })];
    for (let i = 0; i < o.rows; i++) {
      const y = 13 + i * 13;
      els.push(BOX(0, y, o.w, 12, { color: '#101014', alpha: 82, radius: 0 }), BOX(0, y, 25, 12, { color: '#000000', alpha: 90, radius: 0 }), BOX(25, y, 4, 12, { color: '#888888', alpha: 100, radius: 0 }),
        txt(10, y + 2, String(i + 1), { align: 'center', color: '#c3c2b7' }), txt(34, y + 2, 'DRIVER ' + (i + 1), { color: '#c3c2b7' }), txt(o.w - 4, y + 2, '+0.000', { align: 'right', color: '#4fd14f' }));
    }
    return { name: name, w: o.w, h: 13 + o.rows * 13, panel: false, bar: false, elements: els };
  };
  const minimalBoard = () => {
    const els = [txt(0, 0, '{event}', { color: '#a2ef44', bold: true })];
    for (let i = 0; i < 6; i++) {
      els.push(txt(0, 9 * (i + 1), (i + 1) + '  Driver ' + (i + 1), { color: '#d2d1c6' }), txt(168, 9 * (i + 1), '+0.000', { align: 'right', color: '#6be06b' }));
    }
    return { name: 'boatlabs minimal', w: 168, h: 63, panel: false, bar: false, elements: els };
  };
  const proximityBoard = () => ({ name: 'boatlabs proximity', w: 208, h: 63, panel: false, bar: false, elements: [
    BOX(0, 0, 208, 63, { color: '#141419', alpha: 90, radius: 6 }),
    txt(5, 4, 'P{pos}/{racers}', { color: '#a2ef44', bold: true }),
    txt(203, 4, 'LAP {lap}/{laps}', { align: 'right', color: '#c3c2b7' }),
    BOX(5, 15, 198, 1, { color: '#ffffff', alpha: 20, radius: 0 }),
    BOX(5, 36, 198, 1, { color: '#ffffff', alpha: 50, radius: 0 }),
    BOX(54, 33, 1, 5, { color: '#8a8a82', alpha: 100, radius: 0 }), BOX(152, 33, 1, 5, { color: '#8a8a82', alpha: 100, radius: 0 }),
    BOX(102, 25, 3, 11, { color: '#ffffff', alpha: 100, radius: 0 }),
    BOX(103, 18, 1, 18, { color: '#a2ef44', alpha: 100, radius: 0 }),
    txt(5, 51, '-0.000', { color: '#d03b3b' }), txt(203, 51, '+0.000', { align: 'right', color: '#0ca30c' })] });

  const CONV = {
    'hibii/normal.lua': () => ({ name: 'hibii normal', w: 182, h: 31, panel: false, bar: false, elements: [
      IMGP(0, 0, 182, 31, 'hibii/background.png'),
      key(12, 16.5, 17, 8, 'left', 'a'), key(33, 16.5, 17, 8, 'right', 'd'),
      key(91, 29, 61, 5, 'forward', 'w'), key(30, 29, 61, 5, 'back', 's'),
      ...hibiiBar(-0.5),
      txt(31, 6, '{ms} m/s', C), txt(91, 6, '{drift} \u00b0', C), txt(151, 6, '{g} g', C),
      IMGP(116, 19, 10, 7, 'hibii/ping_0.png', { swaps: pingSwaps('hibii') }),
      txt(131, 18, '{name}')] }),
    'hibii/compact.lua': () => ({ name: 'hibii compact', w: 182, h: 18, panel: false, bar: false, elements: [
      IMGP(0, 0, 182, 18, 'hibii/background_compact.png'),
      key(72, 6, 17, 8, 'left', 'a'), key(93, 6, 17, 8, 'right', 'd'),
      key(91, 15.5, 61, 5, 'forward', 'w'), key(30, 15.5, 61, 5, 'back', 's'),
      ...hibiiBar(0),
      txt(31, 5.5, '{ms} m/s', C), txt(151, 5.5, '{drift} \u00b0', C)] }),
    'volvo_r/speedometer_black.lua': volvo('black'),
    'volvo_r/speedometer_white.lua': volvo('white'),
    'boatlabs/level.lua': label('boatlabs level', '{level} \u25cf', '#00ff00'),
    'boatlabs/level_lv.lua': () => ({ name: 'boatlabs level LV', w: 60, h: 15, panel: false, bar: false, show: 'always', elements: [
      BOX(0, 0, 60, 15, { color: '#666666', alpha: 33, radius: 0 }),
      T(3, 3.5, 'LV', { color: '#00ff00' }),
      T(57, 3.5, '{level}', { align: 'right', color: '#00ff00' })] }),
    'basic/speed_label_kph.lua': label('speed label kph', '{kmh} km/h'),
    'basic/speed_label_mph.lua': label('speed label mph', '{mph} mph'),
    'bodkin_boats/drift_angle_diamond.lua': bodkinDiamond('drift angle diamond', [
      txt(16, 16, '{drift}\u00b0', { align: 'center', scale: 0.8 })]),
    'bodkin_boats/g_force_and_angular_velocity_diamond.lua': bodkinDiamond('g-force and turn diamond', [
      txt(16, 11, '{g} g', { align: 'center', scale: 0.75 }),
      txt(16, 21, '{turn}\u00b0/s', { align: 'center', scale: 0.75 })]),
    'bodkin_boats/ping_and_fps_diamond.lua': bodkinDiamond('ping and fps diamond', [
      txt(16, 11, '{fps} fps', { align: 'center', scale: 0.75 }),
      txt(16, 21, '{ping} ms', { align: 'center', scale: 0.75 })]),
    'bodkin_boats/input_diamond.lua': () => {
      // arrows: centres at radius 10 around the middle of a 64px module, 12.8px each, rotated to match the original
      const arrow = (cx, cy, rot, v) => IMGP(cx - 6.4, cy - 6.4, 12.8, 12.8, 'bodkin_boats/diamonds/input_arrow_off.png', { rot, swaps: [sw(v, 'bodkin_boats/diamonds/input_arrow_on.png')] });
      return { name: 'input diamond', w: 64, h: 64, panel: false, bar: false, elements: [
        IMGP(16, 16, 32, 32, 'bodkin_boats/diamonds/background.png', { rot: 45 }),
        arrow(32, 22, 0, 'w'), arrow(42, 32, 90, 'd'), arrow(32, 42, 180, 's'), arrow(22, 32, 270, 'a')] };
    },
    'bodkin_boats/round_speedometer.lua': roundSpeedo('mph', 'mph'),
    'bodkin_boats/round_speedometer_kph.lua': roundSpeedo('km/h', 'kmh'),
    'piggle/piggle.lua': piggleLike('piggle', 'piggle/piggle', { x: 80, y: 5, w: 22, h: 20 }),
    'piggle/renokas.lua': piggleLike('piggle renokas', 'piggle/renokas', { x: 76.9, y: 9.6, w: 28.2, h: 10.8 }),
    'basic/sound_test.lua': () => ({ name: 'sound test', w: 60, h: 15, panel: false, bar: false, elements: [] }),
    'bodkin_boats/timing_system/lap_time_diamond.lua': bodkinDiamond('lap time diamond', [
      txt(16, 11, '00:00.00', { align: 'center', scale: 0.6 }),
      txt(16, 21, '-00.00', { align: 'center', scale: 0.6, color: '#ff5555' })]),
    'bodkin_boats/timing_system/race_diamond.lua': bodkinDiamond('race diamond', [
      txt(16, 11, '{lap}/{laps}', { align: 'center', scale: 0.75 }),
      txt(16, 21, '{pos}', { align: 'center', scale: 0.75 })]),
    'timing_system/race.lua': () => ({ name: 'race timing', w: 100, h: 45, panel: false, bar: false, show: 'always', elements: [
      BOX(0, 0, 100, 14, { color: '#666666', alpha: 33, radius: 0 }), txt(3, 3, 'Lap:', { color: '#ffff00' }), txt(97, 3, '{lap}/{laps}', { align: 'right' }),
      BOX(0, 15, 100, 14, { color: '#666666', alpha: 33, radius: 0 }), txt(3, 18, 'Position:', { color: '#ffff00' }), txt(97, 18, '{pos}', { align: 'right' }),
      BOX(0, 30, 100, 14, { color: '#666666', alpha: 33, radius: 0 }), txt(3, 33, 'Lap Time:', { color: '#ffff00' }), txt(97, 33, '00:00.00', { align: 'right' })] }),
    'timing_system/tt.lua': () => ({ name: 'time trial timing', w: 100, h: 15, panel: false, bar: false, show: 'always', elements: [
      BOX(0, 0, 100, 15, { color: '#666666', alpha: 33, radius: 0 }), txt(3, 3.5, '00:00.00'), txt(97, 3.5, '-00.00', { align: 'right', color: '#ff5555' })] }),
    'zeen/speedometer.lua': () => ({ name: 'zeen zoom', w: 200, h: 12, panel: false, bar: false, elements: [
      txt(100, 2, 'zeen_zoom is the best ice boat racer ever.', { align: 'center', color: '#ff0000' })] }),
    'boatlabs/stars.lua': () => ({ name: 'boatlabs stars', w: 60, h: 15, panel: false, bar: false, show: 'always', elements: [
      BOX(0, 0, 60, 15, { color: '#666666', alpha: 33, radius: 0 }), txt(57, 3.5, '0 \u2b50', { align: 'right', color: '#ffff00' })] }),
    'boatlabs/scoreboard.lua': panelBoard('boatlabs scoreboard', { w: 224, h: 132, rows: 11, rh: 11 }),
    'boatlabs/scoreboard_flush.lua': panelBoard('boatlabs flush', { w: 224, h: 132, rows: 11, rh: 11 }),
    'boatlabs/scoreboard_rounded.lua': panelBoard('boatlabs rounded', { w: 224, h: 132, rows: 11, rh: 11, radius: 6 }),
    'boatlabs/scoreboard_broadcast.lua': broadcastBoard('boatlabs broadcast', { w: 232, rows: 10 }),
    'boatlabs/scoreboard_minimal.lua': minimalBoard,
    'boatlabs/scoreboard_proximity.lua': proximityBoard,
    'boatlabs/scoreboard_debug.lua': () => ({ name: 'boatlabs debug', w: 200, h: 48, panel: false, bar: false, elements: [
      txt(0, 0, 'event: {event}', { color: '#ffff00' }), txt(0, 10, 'racers: {racers}', { color: '#ffff00' }), txt(0, 20, 'position: {pos}', { color: '#ffff00' }),
      txt(0, 30, 'lap: {lap}/{laps}', { color: '#ffff00' }), txt(0, 40, 'name: {name}', { color: '#ffff00' })] })
    // All 30 originals now have converters. Scoreboards, stars and timing screens are static stand-ins (live rows are not in the editor); the original showed an
    // "unavailable" message for the timing screens, so their commented-out designs were used instead.
  };

  // Boatlabs originals stay as raw Lua (undone on request). Remove this line to convert them again.
  Object.keys(CONV).forEach(p => { if (p.startsWith('boatlabs/')) delete CONV[p]; });
  // Timing screens whose originals say "This module is unavliable for now" stay as raw Lua too.
  ['timing_system/race.lua', 'timing_system/tt.lua', 'bodkin_boats/timing_system/race_diamond.lua', 'bodkin_boats/timing_system/lap_time_diamond.lua'].forEach(p => delete CONV[p]);

  // ---- find which original a raw module is: by its path, or by matching its Lua text against the originals
  const norm = s => String(s || '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s+/g, '')), c => c.charCodeAt(0)));
  let byText = null;
  const pathFor = m => {
    if (m.rawPath && CONV[m.rawPath]) return m.rawPath;
    if (!byText) {
      byText = new Map();
      (typeof LUA_DESIGNS !== 'undefined' ? LUA_DESIGNS : []).forEach(([p, b]) => { if (CONV[p]) try { byText.set(norm(dec(b)), p); } catch (e) { } });
    }
    return byText.get(norm(m.raw)) || null;
  };
  // Swap a raw original for its editable version, keeping the module's own settings (position, anchor, etc.)
  const SKIP = { raw: 1, rawPath: 1, elements: 1, name: 1, w: 1, h: 1, panel: 1, bar: 1 };
  const toEditable = m => {
    if (!m || typeof m.raw !== 'string') return m;
    const p = pathFor(m); if (!p) return m;
    const e = CONV[p]();
    for (const k in m) if (!SKIP[k] && !(k in e)) e[k] = m[k];
    return e;
  };
  window.luaToEditable = toEditable;

  // "Start from a design" and the catalogue: originals with a converter now give the editable version directly
  Object.keys(CONV).forEach(p => {
    const t = TEMPLATES['lua:' + p]; if (!t) return;
    t[1] = CONV[p];
    const sel = $('tplSel');
    const o = sel && [...sel.querySelectorAll('option')].find(x => x.value === 'lua:' + p);
    if (o) o.textContent = p.replace(/\.lua$/, '');
  });
  const og = $('tplSel') && [...$('tplSel').querySelectorAll('optgroup')].find(g => /Original Lua designs/.test(g.label));
  if (og) og.label = 'Original designs';

  // Every way a module gets in: adding one, and loading a project (import, restore, autosave)
  try { const _add = addModule; addModule = function (m) { return _add.call(this, toEditable(m)); }; } catch (e) { console.warn('lua_edit: addModule hook', e); }
  try {
    const _fix = fixProject;
    fixProject = function (p) { if (p && Array.isArray(p.modules)) p.modules = p.modules.map(toEditable); return _fix.apply(this, arguments); };
  } catch (e) { console.warn('lua_edit: fixProject hook', e); }

  // Projects already open from before this change
  try {
    if (P && Array.isArray(P.modules) && P.modules.some(m => m && typeof m.raw === 'string' && pathFor(m))) {
      P = fixProject(P); save(); commit(); renderAll();
    }
  } catch (e) { console.warn('lua_edit: convert open project', e); }
})();
