// part1cle exact position / rotation / velocity
// Works WITHOUT any extra mod: bb_boat_hud's Lua has luajava, so we read Minecraft directly.
// (If the old part1cle bridge mod is installed it is used instead.)

GROUPS.push('Position');

const POS_G = GROUPS.length - 1;

const POS_VARS = {
  pos_x: ['Player X, 5 decimal places', '1234.56789', 'PF(PB and PB.x)', POS_G],
  pos_y: ['Player Y, 5 decimal places', '64.00000', 'PF(PB and PB.y)', POS_G],
  pos_z: ['Player Z, 5 decimal places', '-987.65432', 'PF(PB and PB.z)', POS_G],
  pos_yaw: ['Player yaw, -180 to 180, 5 dp', '-92.12345', 'PF(PB and PB.yaw)', POS_G],
  pos_yaw_raw: ['Player yaw unwrapped (keeps counting past 360), 5 dp', '627.87655', 'PF(PB and PB.yaw_raw)', POS_G],
  pos_pitch: ['Player pitch, 5 dp (- = looking up)', '12.50000', 'PF(PB and PB.pitch)', POS_G],
  pos_facing: ['Compass direction you face (N, NE, E ...)', 'E', 'PFACE(PB and PB.yaw)', POS_G],
  pos_block: ['Block coords "x y z"', '1234 64 -988', 'PB and (math.floor(PB.x) .. " " .. math.floor(PB.y) .. " " .. math.floor(PB.z)) or ""', POS_G],
  boat_x: ['Boat X, 5 dp', '1234.56012', 'PF(PB and PB.boat_x)', POS_G],
  boat_y: ['Boat Y, 5 dp', '63.93750', 'PF(PB and PB.boat_y)', POS_G],
  boat_z: ['Boat Z, 5 dp', '-987.64110', 'PF(PB and PB.boat_z)', POS_G],
  boat_yaw: ['Boat yaw, -180 to 180, 5 dp', '-90.00000', 'PF(PB and PB.boat_yaw)', POS_G],
  vel_x: ['Velocity X in blocks per tick (boat if riding), 5 dp', '1.84211', 'PF(PB and (PB.boat_vx or PB.vx))', POS_G],
  vel_y: ['Velocity Y in blocks per tick, 5 dp', '0.00000', 'PF(PB and (PB.boat_vy or PB.vy))', POS_G],
  vel_z: ['Velocity Z in blocks per tick, 5 dp', '-0.03120', 'PF(PB and (PB.boat_vz or PB.vz))', POS_G],
  vel_bps: ['Horizontal speed in blocks per second, 5 dp', '36.84475', 'PF(PB and (PB.boat_hspeed or PB.hspeed))', POS_G],
  pos_ok: ['Position data is working (1 or 0)', 1, 'YN(PB ~= nil)', POS_G],
  pos_error: ['Why position is blank (empty when working)', '', '(PB == nil and P1ERR) or ""', POS_G]
};

Object.assign(VARS, POS_VARS);

const POS_LUA = [
  '-- part1cle exact position (no mod needed)',
  'local PB = nil',
  'if type(part1cle) == "function" then local r = part1cle() if type(r) == "table" and r.ok then PB = r end end',
  'local function P1W(a) return ((a % 360) + 540) % 360 - 180 end',
  'if not PB and luajava then',
  '  local ok, r = pcall(function()',
  '    if not P1MC then',
  '      local T = luajava.bindClass("java.lang.Thread")',
  '      P1MC = T:currentThread():getContextClassLoader():loadClass("net.minecraft.class_310")',
  '    end',
  '    local p = P1MC:method_1551().field_1724',
  '    if p == nil then return nil end',
  '    local t = { ok = true }',
  '    t.x = p:method_23317() t.y = p:method_23318() t.z = p:method_23321()',
  '    t.yaw_raw = p:method_36454() t.yaw = P1W(t.yaw_raw) t.pitch = p:method_36455()',
  '    local v = p:method_5854()',
  '    if v ~= nil then t.boat_x = v:method_23317() t.boat_y = v:method_23318() t.boat_z = v:method_23321() t.boat_yaw = P1W(v:method_36454()) end',
  '    local vel = (v or p):method_18798()',
  '    t.vx = vel.field_1352 t.vy = vel.field_1351 t.vz = vel.field_1350',
  '    t.hspeed = math.sqrt(t.vx * t.vx + t.vz * t.vz) * 20',
  '    return t',
  '  end)',
  '  if ok then PB = r P1ERR = nil else P1ERR = tostring(r) end',
  'elseif not PB then P1ERR = "luajava not available" end',
  'local function PF(v, n) if type(v) ~= "number" then return "" end return string.format("%." .. (n or 5) .. "f", v) end',
  'local function PFACE(y) if type(y) ~= "number" then return "" end local d = {"S", "SW", "W", "NW", "N", "NE", "E", "SE"} return d[(math.floor((y + 22.5) / 45) % 8) + 1] end'
].join(NL);

const _genPOS = genLua;

genLua = function (m) {
  let s = _genPOS(m);
  if (/\bPB\b|PF\(|PFACE\(/.test(s) && s.indexOf('local function SET(k, f)') >= 0) s = s.replace('local function SET(k, f)', POS_LUA + NL + 'local function SET(k, f)');
  return s;
};
