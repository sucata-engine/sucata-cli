local js = {}
for name, value in pairs(_G) do
  if type(name) == "string" and name:sub(1, 5) == "__js_" then
    js[name:sub(6)] = value
  end
end
for name in pairs(js) do
  _G["__js_" .. name] = nil
end

sucata = {}

local traceback = debug.traceback
local report_error = js.error

local warned = {}

local function where(level)
  local info = debug.getinfo(level + 1, "Sl")
  if info and info.currentline and info.currentline > 0 then
    return info.short_src .. ":" .. info.currentline
  end
  return "unknown location"
end

local function unsupported(feature, level)
  if warned[feature] then
    return
  end
  warned[feature] = true
  js.warn(feature .. " is not supported on the web (" .. where((level or 3)) .. ")")
end
sucata._unsupported = unsupported

local MOUSE = 512
local MAX_GAMEPADS = 8

local function zeros(n)
  local t = {}
  for i = 0, n - 1 do
    t[i] = 0
  end
  return t
end

local T = { delta = 0.016, raw_delta = 0.016, time_scale = 1, fps = 60 }
local I = {
  keys_down = {},
  keys_pressed = {},
  keys_released = {},
  btn_down = {},
  btn_pressed = {},
  btn_released = {},
  mods = 0,
  mouse_pos = zeros(2),
  mouse_delta = zeros(2),
  scroll = zeros(2),
  last_char = 0,
}
local M = { x = 0, y = 0 }
local C = { position = zeros(2), zoom = 1, rotation = 0 }
local S = { tick_ms = 0, draw_ms = 0, frame_ms = 0, texture_bytes = 0, draw_calls = 0, textures = 0 }
local screen = { width = 800, height = 600 }
local pads = {}
for slot = 0, MAX_GAMEPADS - 1 do
  pads[slot] = { connected = 0, held = {}, pressed = {}, released = {}, axes = zeros(8), mask = 0 }
end

local hoverables = {}
local hover = nil

local api = {
  time = T,
  input = I,
  screen = screen,
  mouse = M,
  camera = C,
  gamepads = pads,
  stats = S,
  is_hover = function(id, _, x, y, w, h, z, fixed)
    hoverables[#hoverables + 1] = { id = id, x = x, y = y, w = w, h = h, z = z, fixed = fixed ~= 0 }
    return id == hover and 1 or 0
  end,
}

local MAX_ERRORS = 20
local errors = {}

local function push_error(msg)
  errors[#errors + 1] = msg
  if #errors > MAX_ERRORS then
    table.remove(errors, 1)
  end
end

local runtime = {
  api = api,
  traceback = traceback,
  errors = errors,
  push_error = push_error,
  report = function(where_, err)
    local msg = where_ .. " " .. tostring(err)
    push_error(msg)
    report_error(msg)
  end,
}
sucata._runtime = runtime
sucata.debug = false
sucata.meta = { OS = "web", VERSION = js.version() }

local keys = {}
local next_code = 0
local function key(...)
  next_code = next_code + 1
  for i = 1, select("#", ...) do
    keys[(select(i, ...))] = next_code
  end
end
for c = string.byte("a"), string.byte("z") do
  key(string.char(c))
end
key("space", " ")
key("escape", "esc")
key("enter", "return")
key("shift")
key("ctrl", "control")
key("alt")
key("apostrophe")
key("tab")
key("up")
key("down")
key("left")
key("right")
for n = 1, 12 do
  key("f" .. n)
end
key("grave")
keys.mouse_left = MOUSE
keys.mouse_right = MOUSE + 1
keys.mouse_middle = MOUSE + 2

sucata._keys = keys
sucata._mouse_offset = MOUSE
sucata._max_gamepads = MAX_GAMEPADS
sucata._gamepad_buttons = {
  a = 0, b = 1, x = 2, y = 3, back = 4, guide = 5, start = 6, left_stick = 7, right_stick = 8,
  left_shoulder = 9, right_shoulder = 10, dpad_up = 11, dpad_down = 12, dpad_left = 13, dpad_right = 14,
}
sucata._gamepad_axes = { left_x = 0, left_y = 1, right_x = 2, right_y = 3, trigger_left = 4, trigger_right = 5 }
sucata._gamepad_name = function(slot)
  return js.pad_name(slot)
end
sucata._gamepad_rumble = function(slot, triggers, a, b, ms)
  return js.pad_rumble(slot, triggers and true or false, a, b, ms) == true
end
sucata._gamepad_can_rumble = function(slot, triggers)
  return js.pad_can_rumble(slot, triggers and true or false) == true
end

local graphic = {}
sucata.graphic = graphic

local function make_sprite(path, r, g, b, a, cw, ch, spacing, margin, index)
  return js.sprite(path, r, g, b, a, cw, ch, spacing, margin, index)
end

graphic.load_texture = function(path, r, g, b, a)
  if type(path) ~= "string" then
    error("load_texture: path must be a string", 2)
  end
  return make_sprite(path, r, g, b, a)
end

graphic.color = function(r, g, b, a)
  return make_sprite("", r, g, b, a)
end

graphic.load_atlas = function(path, cell_w, cell_h, spacing, margin, r, g, b, a)
  if type(path) ~= "string" then
    error("load_atlas: path must be a string", 2)
  end
  if type(cell_w) ~= "number" or cell_w <= 0 then
    error("load_atlas: cell width must be a positive number", 2)
  end
  cell_h = cell_h or cell_w
  spacing = spacing or 0
  margin = margin or 0
  return setmetatable({}, {
    __index = function(frames, index)
      if type(index) ~= "number" or index < 1 or index % 1 ~= 0 then
        return nil
      end
      local handle = make_sprite(path, r, g, b, a, cell_w, cell_h, spacing, margin, index - 1)
      rawset(frames, index, handle)
      return handle
    end,
  })
end

graphic.load_font = function(path)
  if type(path) ~= "string" then
    error("load_font: path must be a string", 2)
  end
  return js.font(path)
end

local textures = {}
local fonts = {}

local function texture_of(value)
  if value == nil then
    return 0
  end
  local handle = textures[value]
  if handle then
    return handle
  end
  if type(value) ~= "string" then
    error("texture must be a handle from load_texture, load_atlas or color, or a path", 3)
  end
  handle = make_sprite(value)
  textures[value] = handle
  return handle
end

local function font_of(value)
  if value == nil then
    return 0
  end
  if type(value) == "number" then
    return value
  end
  local handle = fonts[value]
  if handle then
    return handle
  end
  if type(value) ~= "string" then
    error("font must be a handle from load_font or a path", 3)
  end
  handle = js.font(value)
  fonts[value] = handle
  return handle
end

local function check_shader(shader)
  if shader ~= nil and shader ~= 0 then
    unsupported("custom shaders", 4)
  end
end

local js_rect = js.rect
graphic.rect = function(tex, x, y, w, h, z, rotation, scale_x, scale_y, origin_x, origin_y, fixed,
                        tiled, tile_w, tile_h, shader)
  if type(tex) ~= "number" then
    tex = texture_of(tex)
  end
  if shader then
    check_shader(shader)
  end
  js_rect(tex, x, y, w, h, z or 0, rotation, scale_x, scale_y, origin_x, origin_y, fixed == true,
    tiled == true, tile_w, tile_h)
end

local js_shape = js.shape
local sqrt = math.sqrt
local shape_tex, shape_r, shape_g, shape_b, shape_a = 0, 1, 1, 1, 1

local function shape_color(color, fn)
  if color == nil or color == true then
    shape_tex, shape_r, shape_g, shape_b, shape_a = 0, 1, 1, 1, 1
  elseif type(color) == "number" then
    shape_tex = color
  elseif type(color) == "table" then
    shape_tex = 0
    shape_r = color.r or color[1] or 1
    shape_g = color.g or color[2] or 1
    shape_b = color.b or color[3] or 1
    shape_a = color.a or color[4] or 1
  else
    error(fn .. ": color must be a handle from graphic.color or a table {r, g, b, a}", 3)
  end
end

local function vector(v, fn, name)
  if type(v) ~= "table" then
    error(fn .. ": " .. name .. " must be a Vector2 {x = ..., y = ...}", 3)
  end
  return v.x or v[1] or 0, v.y or v[2] or 0
end

local function emit_shape(z, fixed, ax, ay, bx, by, cx, cy, dx, dy)
  js_shape(shape_tex, shape_r, shape_g, shape_b, shape_a, z or 0, fixed == true, ax, ay, bx, by, cx, cy, dx, dy)
end

local function emit_line(ax, ay, bx, by, thickness, z, fixed)
  local dx, dy = bx - ax, by - ay
  local length = sqrt(dx * dx + dy * dy)
  if length == 0 then
    return
  end
  local half = (thickness or 1) * 0.5 / length
  local nx, ny = -dy * half, dx * half
  emit_shape(z, fixed, ax + nx, ay + ny, ax - nx, ay - ny, bx - nx, by - ny, bx + nx, by + ny)
end

graphic.pixel = function(points, color, z, size, fixed)
  if type(points) ~= "table" then
    error("pixel: points must be a Vector2 or a list of Vector2", 2)
  end
  shape_color(color, "pixel")
  size = size or 1
  if points.x ~= nil or type(points[1]) == "number" then
    local x, y = vector(points, "pixel", "position")
    emit_shape(z, fixed, x, y, x, y + size, x + size, y + size, x + size, y)
    return
  end
  for i = 1, #points do
    local x, y = vector(points[i], "pixel", "position")
    emit_shape(z, fixed, x, y, x, y + size, x + size, y + size, x + size, y)
  end
end

graphic.line = function(from, to, color, thickness, z, fixed)
  local ax, ay = vector(from, "line", "from")
  local bx, by = vector(to, "line", "to")
  shape_color(color, "line")
  emit_line(ax, ay, bx, by, thickness, z, fixed)
end

graphic.triangle = function(a, b, c, fill, z, fixed, outline, thickness)
  local ax, ay = vector(a, "triangle", "a")
  local bx, by = vector(b, "triangle", "b")
  local cx, cy = vector(c, "triangle", "c")
  if fill ~= false then
    shape_color(fill, "triangle")
    emit_shape(z, fixed, ax, ay, bx, by, cx, cy, cx, cy)
  end
  if outline ~= nil and outline ~= false then
    shape_color(outline, "triangle")
    emit_line(ax, ay, bx, by, thickness, z, fixed)
    emit_line(bx, by, cx, cy, thickness, z, fixed)
    emit_line(cx, cy, ax, ay, thickness, z, fixed)
  end
end

local ALIGN = { left = 0, center = 1, right = 2 }
local js_text = js.text
graphic.text = function(str, x, y, size, z, r, g, b, a, fixed, font, align, max_width,
                        rotation, scale_x, scale_y, origin_x, origin_y, shader)
  if type(str) ~= "string" then
    str = tostring(str)
  end
  if shader then
    check_shader(shader)
  end
  js_text(str, x, y, size or 16, z or 0, r, g, b, a, fixed == true, font_of(font), ALIGN[align] or 0,
    max_width or 0, rotation, scale_x, scale_y, origin_x, origin_y)
end

graphic.set_background_color = function(color)
  if type(color) ~= "table" then
    error("set_background_color: color must be a table", 2)
  end
  js.background(color[1] or color.r or 0, color[2] or color.g or 0, color[3] or color.b or 0, color[4] or color.a or 1)
end

graphic.preload_texture = function(path)
  js.preload(path)
end

local hot_threshold = 300
graphic.get_hot_texture_threshold = function()
  return hot_threshold
end
graphic.set_hot_texture_threshold = function(value)
  hot_threshold = value
end

graphic.load_shader = function()
  unsupported("custom shaders (sucata.graphic.load_shader)")
  return nil
end
graphic.add_post_processing = function()
  unsupported("post-processing (sucata.graphic.add_post_processing)")
end
graphic.set_post_processing_args = function()
  unsupported("post-processing (sucata.graphic.set_post_processing_args)")
end
graphic.remove_post_processing = function()
  unsupported("post-processing (sucata.graphic.remove_post_processing)")
end

sucata.camera = {
  get_camera_position = function()
    return C.position[0], C.position[1]
  end,
  set_camera_position = function(x, y)
    C.position[0], C.position[1] = x, y
  end,
  get_camera_rotation = function()
    return C.rotation
  end,
  set_camera_rotation = function(rotation)
    C.rotation = rotation
  end,
  get_camera_zoom = function()
    return C.zoom
  end,
  set_camera_zoom = function(zoom)
    C.zoom = zoom
  end,
}

local win = {
  width = 800,
  height = 600,
  title = "Sucata",
  vsync = 1,
  max_fps = 60,
  fullscreen = false,
  keep_aspect = 0,
  mouse_visible = true,
  mouse_lock = false,
  icon = "",
  cursor = "default",
}
local init_callback = nil

local function flag(value)
  if type(value) == "boolean" then
    return value and 1 or 0
  end
  return tonumber(value) or 0
end

sucata.window = {
  set_window_size = function(width, height)
    win.width, win.height = width, height
    js.window_size(width, height)
  end,
  get_window_size = function()
    return win.width, win.height
  end,
  set_window_title = function(title)
    win.title = tostring(title)
    js.title(win.title)
  end,
  get_window_title = function()
    return win.title
  end,
  set_keep_aspect = function(keep)
    win.keep_aspect = flag(keep)
    js.keep_aspect(win.keep_aspect)
  end,
  get_keep_aspect = function()
    return win.keep_aspect
  end,
  set_fullscreen = function(fullscreen)
    win.fullscreen = fullscreen == true
    js.fullscreen(win.fullscreen)
  end,
  get_fullscreen = function()
    return win.fullscreen
  end,
  set_vsync = function(vsync)
    win.vsync = vsync
  end,
  get_vsync = function()
    return win.vsync
  end,
  set_max_fps = function(max_fps)
    win.max_fps = max_fps
    js.max_fps(max_fps)
  end,
  get_max_fps = function()
    return win.max_fps
  end,
  set_mouse_visible = function(visible)
    win.mouse_visible = visible == true
    js.mouse_visible(win.mouse_visible)
  end,
  get_mouse_visible = function()
    return win.mouse_visible
  end,
  set_mouse_lock = function(locked)
    win.mouse_lock = locked == true
    js.mouse_lock(win.mouse_lock)
  end,
  get_mouse_lock = function()
    return win.mouse_lock
  end,
  set_cursor = function(cursor)
    win.cursor = cursor
    js.cursor(cursor)
  end,
  get_cursor = function()
    return win.cursor
  end,
  set_window_icon = function(path)
    win.icon = path
    js.icon(path)
  end,
  get_window_icon = function()
    return win.icon
  end,
  show_debug_info = function() end,
  on_init = function(callback)
    init_callback = callback
  end,
  quit = function()
    js.quit()
  end,
}

sucata.audio = {
  play = function(props)
    if type(props) ~= "table" or type(props.sound) ~= "string" then
      error("play: expects a table with a sound path", 2)
    end
    return js.audio_play(props.sound, props.volume or 1, props.pitch or 1, props.group or "default", props.loop == true)
  end,
  stop = function(id)
    js.audio_stop(id)
  end,
  pause = function(id)
    js.audio_pause(id)
  end,
  unpause = function(id)
    js.audio_unpause(id)
  end,
  get_volume = function(id)
    return js.audio_get(id, "volume")
  end,
  set_volume = function(id, value)
    js.audio_set(id, "volume", value)
  end,
  get_pitch = function(id)
    return js.audio_get(id, "pitch")
  end,
  set_pitch = function(id, value)
    js.audio_set(id, "pitch", value)
  end,
  get_group_volume = function(group)
    return js.audio_group_get(group, "volume")
  end,
  set_group_volume = function(group, value)
    js.audio_group_set(group, "volume", value)
  end,
  get_group_pitch = function(group)
    return js.audio_group_get(group, "pitch")
  end,
  set_group_pitch = function(group, value)
    js.audio_group_set(group, "pitch", value)
  end,
}

local function check_path(path, fn)
  if type(path) ~= "string" then
    error(fn .. ": path must be a string", 3)
  end
  if not path:find("^%a+://") then
    unsupported("sucata.filesystem with paths outside src://, build:// and data://", 4)
    return false
  end
  return true
end

sucata.filesystem = {
  exists = function(path)
    return check_path(path, "exists") and js.fs_exists(path) or false
  end,
  read_file = function(path)
    if not check_path(path, "read_file") then
      return nil
    end
    return js.fs_read(path)
  end,
  write = function(path, content)
    if not check_path(path, "write") then
      return false
    end
    return js.fs_write(path, tostring(content))
  end,
  remove = function(path)
    if check_path(path, "remove") then
      js.fs_remove(path)
    end
  end,
  rename = function(old_path, new_path)
    if check_path(old_path, "rename") and check_path(new_path, "rename") then
      js.fs_rename(old_path, new_path)
    end
  end,
  mkdir = function(path)
    if check_path(path, "mkdir") then
      js.fs_mkdir(path)
    end
  end,
  read_dir = function(path)
    if not check_path(path, "read_dir") then
      return nil
    end
    local listing = js.fs_list(path)
    if listing == nil then
      return nil
    end
    local names = {}
    for name in listing:gmatch("[^\n]+") do
      names[#names + 1] = name
    end
    return names
  end,
  open_dialog = function()
    unsupported("sucata.filesystem.open_dialog")
    return nil
  end,
}

sucata.system = {
  execute = function()
    unsupported("sucata.system.execute")
    return -1, "", "sucata.system is not supported on the web"
  end,
}

sucata.ui = setmetatable({}, {
  __index = function(t, name)
    local fn = function(props)
      unsupported("sucata.ui", 3)
      if name == "draw_slider" then
        return false, type(props) == "table" and props.value or 0
      elseif name == "draw_textbox" then
        return false, false, type(props) == "table" and props.text or ""
      elseif name == "draw_checkbox" then
        return false, false
      end
      return false
    end
    rawset(t, name, fn)
    return fn
  end,
})

package.preload.ffi = function()
  unsupported("LuaJIT FFI (require \"ffi\")", 4)
  return setmetatable({}, {
    __index = function(_, field)
      error("ffi." .. tostring(field) .. " is not available on the web", 2)
    end,
  })
end

package.preload["sucata.devtools"] = function()
  unsupported("sucata.devtools", 4)
  local noop = function() end
  return {
    name = "sucata.devtools",
    open = noop,
    close = noop,
    toggle = noop,
    is_open = function()
      return false
    end,
    pause = noop,
    resume = noop,
    step = noop,
  }
end

table.insert(package.searchers, 2, function(name)
  local base = name:gsub("%.", "/")
  local addon, rest = base:match("^([^/]+)/?(.*)$")
  local candidates = { base .. ".lua", base .. "/init.lua" }
  if rest == "" then
    candidates[3] = "addon://" .. addon .. "/init.lua"
    candidates[4] = "addon://" .. addon .. "/" .. addon .. ".lua"
  else
    candidates[3] = "addon://" .. addon .. "/" .. rest .. ".lua"
    candidates[4] = "addon://" .. addon .. "/" .. rest .. "/init.lua"
  end
  for _, path in ipairs(candidates) do
    local source = js.read(path)
    if source then
      local chunk, err = load(source, "@" .. path)
      if not chunk then
        error(err, 0)
      end
      return chunk, path
    end
  end
  return "\n\tno file '" .. base .. ".lua' in the game archive"
end)

for _, name in ipairs({ "scene", "events", "time", "math", "input", "gamepad" }) do
  local source = js.runtime_source(name)
  package.preload["sucata." .. name] = assert(load(source, "=sucata/" .. name))
end

local function process_hoverables()
  if #hoverables == 0 then
    hover = nil
    return
  end
  local mx, my = M.x, M.y
  if C.rotation ~= 0 then
    local cos_r, sin_r = math.cos(-C.rotation), math.sin(-C.rotation)
    mx, my = mx * cos_r - my * sin_r, mx * sin_r + my * cos_r
  end
  local wx = (mx + C.position[0]) / C.zoom
  local wy = (my + C.position[1]) / C.zoom
  local best, best_z = nil, nil
  for i = 1, #hoverables do
    local h = hoverables[i]
    local px = h.fixed and M.x or wx
    local py = h.fixed and M.y or wy
    if px >= h.x and px <= h.x + h.w and py >= h.y and py <= h.y + h.h then
      if best == nil or h.z > best_z then
        best, best_z = h.id, h.z
      end
    end
    hoverables[i] = nil
  end
  hover = best
end

local function clear_flags(t)
  for k in pairs(t) do
    t[k] = nil
  end
end

local function clear_input()
  clear_flags(I.keys_pressed)
  clear_flags(I.keys_released)
  clear_flags(I.btn_pressed)
  clear_flags(I.btn_released)
  I.mouse_delta[0], I.mouse_delta[1] = 0, 0
  I.scroll[0], I.scroll[1] = 0, 0
  I.last_char = 0
  for slot = 0, MAX_GAMEPADS - 1 do
    clear_flags(pads[slot].pressed)
    clear_flags(pads[slot].released)
  end
end

function __sucata_key(name, down)
  local code = keys[name]
  if not code then
    return
  end
  if down then
    if not I.keys_down[code] then
      I.keys_pressed[code] = true
    end
    I.keys_down[code] = true
  else
    if I.keys_down[code] then
      I.keys_released[code] = true
    end
    I.keys_down[code] = nil
  end
end

function __sucata_button(index, down)
  if down then
    if not I.btn_down[index] then
      I.btn_pressed[index] = true
    end
    I.btn_down[index] = true
  else
    if I.btn_down[index] then
      I.btn_released[index] = true
    end
    I.btn_down[index] = nil
  end
end

function __sucata_mouse(x, y)
  I.mouse_delta[0] = I.mouse_delta[0] + (x - M.x)
  I.mouse_delta[1] = I.mouse_delta[1] + (y - M.y)
  M.x, M.y = x, y
  I.mouse_pos[0], I.mouse_pos[1] = x, y
end

function __sucata_scroll(dx, dy)
  I.scroll[0] = I.scroll[0] + dx
  I.scroll[1] = I.scroll[1] + dy
end

function __sucata_char(code)
  I.last_char = code
end

function __sucata_pad(slot, connected, mask, a0, a1, a2, a3, a4, a5)
  local pad = pads[slot]
  if not pad then
    return
  end
  pad.connected = connected
  if connected == 0 then
    clear_flags(pad.held)
    pad.mask = 0
    return
  end
  local previous = pad.mask
  for i = 0, 14 do
    local bitv = 1 << i
    local now = mask & bitv ~= 0
    local before = previous & bitv ~= 0
    pad.held[i] = now or nil
    if now and not before then
      pad.pressed[i] = true
    elseif before and not now then
      pad.released[i] = true
    end
  end
  pad.mask = mask
  local axes = pad.axes
  axes[0], axes[1], axes[2], axes[3], axes[4], axes[5] = a0, a1, a2, a3, a4, a5
end
