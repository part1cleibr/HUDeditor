// part1cle HUD maker: readable value names, full value search, old names still work.
(function () {
  if (typeof VARS === 'undefined') return;
  const REN = {
    ms: 'speed_ms', hkmh: 'flat_speed_kmh', top: 'top_speed_kmh', driftraw: 'drift_signed', driftside: 'drift_side',
    g: 'g_force', turn: 'turn_rate', turnraw: 'turn_rate_signed', ground: 'on_ground', wall: 'touching_wall', inboat: 'in_boat',
    w: 'key_w', a: 'key_a', s: 'key_s', d: 'key_d', keys: 'keys_held', level: 'xp_level', msg: 'action_bar_text', editor: 'in_editor',
    event: 'event_title', sub: 'board_subtitle', pos: 'position', racers: 'driver_count', lap: 'current_lap', laps: 'total_laps',
    lapsdone: 'laps_done', pitsdone: 'pits_done', pits: 'pits_needed', gap: 'gap_to_leader', delta: 'lap_delta', best: 'best_lap',
    fl: 'fastest_lap', status: 'race_status', boost: 'boost_on', drs: 'drs_state', attack: 'attack_mode', tyre: 'tyre_letter',
    tyrename: 'tyre_name', wear: 'tyre_left_pct', points: 'event_points', rain: 'water_level', qual: 'is_qualifying', racing: 'in_race',
    pb: 'personal_best', cp: 'checkpoints_done', cps: 'checkpoints_total', finishes: 'finished_runs', timespent: 'time_on_track',
    toppct: 'top_percent', medal: 'medal_held', nextmedal: 'next_medal', togo: 'time_to_next_medal', bronze: 'bronze_time',
    silver: 'silver_time', gold: 'gold_time', diamond: 'diamond_time', netherite: 'netherite_time', tt: 'in_time_trial'
  };
  const DESC = {
    lap_delta: 'This lap vs your best lap. - is faster. Blank until the server has a lap to compare',
    gap_to_leader: 'How far behind 1st place you are', drift_signed: 'Drift angle, - is left and + is right',
    turn_rate_signed: 'Turn rate, - is left and + is right', flat_speed_kmh: 'Speed km/h ignoring going up or down',
    keys_held: 'Keys you are holding as text, like WA', top_percent: 'You are in the top __ % of players',
    time_to_next_medal: 'Time you still need to find for the next medal', boost_on: 'Shows DRS or ATK while a boost is on'
  };
  const OLD = window.PX_OLD_NAMES = {};
  const ent = Object.entries(VARS);
  ent.forEach(([k]) => delete VARS[k]);
  ent.forEach(([k, d]) => { const n = REN[k] && !ent.some(e => e[0] === REN[k]) ? REN[k] : k; const c = d.slice(); if (DESC[n]) c[0] = DESC[n]; VARS[n] = c; if (n !== k) OLD[k] = n; });
  // old names keep working everywhere (preview, checks, Lua) but stay out of every list
  Object.keys(OLD).forEach(o => Object.defineProperty(VARS, o, { value: VARS[OLD[o]], enumerable: false, writable: true, configurable: true }));
  if (typeof VALUES !== 'undefined') { Object.keys(VALUES).forEach(k => delete VALUES[k]); Object.entries(VARS).forEach(([k, d]) => { VALUES[k] = [d[0], d[1]]; }); }

  const swap = s => typeof s === 'string' ? s.replace(/\{([A-Za-z_]\w*)\}/g, (a, b) => OLD[b] ? '{' + OLD[b] + '}' : a) : s;
  const mig = p => {
    if (!p) return p;
    (p.modules || []).forEach(m => (m.elements || []).forEach(e => {
      for (const k in e) if (typeof e[k] === 'string') e[k] = swap(e[k]);
      if (e.type !== 'bar' && OLD[e.value]) e.value = OLD[e.value];
    }));
    (p.vars || []).forEach(c => { for (const k in c) if (k !== 'key' && typeof c[k] === 'string') c[k] = swap(c[k]); });
    return p;
  };
  window.pxMigrateNames = mig;
  if (typeof fixProject === 'function') { const of = fixProject; fixProject = function (p) { return mig(of(p)); }; }
  if (typeof starter === 'function') { const os = starter; starter = function () { return mig(os()); }; }
  if (typeof addModule === 'function') { const oa = addModule; addModule = function (m) { mig({ modules: [m] }); return oa(m); }; }
  if (typeof demo === 'function') { const od = demo; demo = function () { const v = od.apply(this, arguments); if (v) for (const o in OLD) if (v[o] !== undefined) v[OLD[o]] = v[o]; return v; }; }
  try { if (typeof P !== 'undefined' && P) { mig(P); if (typeof renderAll === 'function') renderAll(); } } catch (e) { }

  // bottom live values strip: rebuild with the readable names
  try {
    const vs = document.querySelector('#dVals .vs');
    if (vs && typeof insertValue === 'function') {
      vs.innerHTML = '';
      Object.entries(VARS).forEach(([k, d]) => { const c = document.createElement('code'); c.textContent = '{' + k + '}'; c.title = d[0] + '. Click to insert into the selected text'; c.addEventListener('click', () => insertValue(k)); vs.append(c); });
    }
  } catch (e) { }

  // value search: every value, grouped, plain words first
  if (typeof uxValueMenu === 'function') uxValueMenu = function (cx, cy, at) {
    const list = h('div', { className: 'scr' });
    const q = h('input', { type: 'text', placeholder: 'Search values (speed, gap, lap, medal...)' });
    const back = {}; for (const o in OLD) back[OLD[o]] = o;
    const custom = () => (typeof P !== 'undefined' && P.vars || []).map(c => [c.key, [c.name || 'Your own value', '', '', -1]]);
    const all = () => {
      const s = q.value.toLowerCase().trim().replace(/[{}]/g, '');
      return Object.entries(VARS).concat(custom()).filter(([k, d]) => !s || (k + ' ' + k.replace(/_/g, ' ') + ' ' + (back[k] || '') + ' ' + d[0]).toLowerCase().includes(s));
    };
    const put = k => uxPlace(T(0, 0, '{' + k + '}'), at);
    const fillL = () => {
      list.innerHTML = '';
      const r = all();
      if (!r.length) { list.append(h('div', { className: 'hint', style: 'padding:6px 8px' }, 'Nothing matches.')); return; }
      const gs = (typeof GROUPS !== 'undefined' ? GROUPS : []).map((g, i) => [g, i]).concat([['Your own values', -1]]);
      gs.forEach(([g, gi]) => {
        const items = r.filter(([, d]) => d[3] === gi);
        if (!items.length) return;
        list.append(h('div', { style: 'padding:8px 10px 3px;font-size:10.5px;font-weight:600;color:var(--dim,#86a3a7);letter-spacing:.04em' }, g + ' (' + items.length + ')'));
        items.forEach(([k, d]) => list.append(mi('{ }', d[0], () => put(k), null, '', '{' + k + '}')));
      });
    };
    q.addEventListener('input', fillL);
    q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const f = all()[0]; if (f) { uxClose(); put(f[0]); } } if (ev.key === 'Escape') uxClose(); });
    fillL();
    uxMenu(cx, cy, [h('div', { className: 'hd' }, 'Add a live value', h('small', {}, Object.keys(VARS).length + ' values. Click one to add it as text')), h('div', { style: 'padding:2px 8px 6px' }, q), list]);
    setTimeout(() => q.focus(), 0);
  };
})();
