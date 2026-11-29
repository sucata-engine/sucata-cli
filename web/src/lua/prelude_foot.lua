local phases = nil

local WINDOW_FIELDS = {
  title = function(v)
    sucata.window.set_window_title(v)
  end,
  vsync = function(v)
    sucata.window.set_vsync(flag(v))
  end,
  max_fps = function(v)
    sucata.window.set_max_fps(v)
  end,
  keep_aspect = function(v)
    sucata.window.set_keep_aspect(v)
  end,
  fullscreen = function(v)
    win.fullscreen = v == true
  end,
  mouse_visible = function(v)
    sucata.window.set_mouse_visible(v)
  end,
  mouse_lock = function(v)
    win.mouse_lock = v == true
  end,
}

local function apply_manifest()
  local source = js.read("manifest.lua")
  if not source then
    return
  end
  local chunk, err = load(source, "@manifest.lua", "t", {})
  if not chunk then
    report_error("Failed to load manifest.lua: " .. tostring(err))
    return
  end
  local ok, manifest = pcall(chunk)
  if not ok or type(manifest) ~= "table" then
    report_error("Failed to run manifest.lua: " .. tostring(manifest))
    return
  end
  if type(manifest.icon) == "string" then
    sucata.window.set_window_icon(manifest.icon)
  end
  local window = type(manifest.window) == "table" and manifest.window or {}
  if window.title == nil and type(manifest.name) == "string" then
    sucata.window.set_window_title(manifest.name)
  end
  if type(window.width) == "number" or type(window.height) == "number" then
    sucata.window.set_window_size(window.width or win.width, window.height or win.height)
  end
  for key, apply in pairs(WINDOW_FIELDS) do
    if window[key] ~= nil then
      apply(window[key])
    end
  end
  if window.high_dpi == false then
    unsupported("window.high_dpi = false", 2)
  end
end

function __sucata_start()
  apply_manifest()

  local source = js.read("main.lua")
  if not source then
    report_error("main.lua was not found in the game archive")
    return false
  end
  local chunk, err = load(source, "@main.lua")
  if not chunk then
    report_error(tostring(err))
    return false
  end
  local ok, root = xpcall(chunk, traceback)
  if not ok then
    runtime.report("[main.lua]", root)
    root = nil
  end
  phases = sucata._boot(type(root) == "table" and root or nil)
  phases.init()
  return true
end

function __sucata_frame(dt, fps, width, height)
  T.raw_delta = dt
  T.delta = dt * T.time_scale
  T.fps = fps
  screen.width, screen.height = width, height

  if init_callback then
    local callback = init_callback
    init_callback = nil
    local ok, err = xpcall(callback, traceback)
    if not ok then
      runtime.report("[on_init]", err)
    end
  end

  phases.tick()
  process_hoverables()
  js.begin_draw(C.position[0], C.position[1], C.zoom, C.rotation)
  phases.draw()
  clear_input()
  phases.late()
end
