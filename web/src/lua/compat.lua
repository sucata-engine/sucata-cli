unpack = unpack or table.unpack
loadstring = loadstring or load
table.maxn = table.maxn or function(t)
  local max = 0
  for k in pairs(t) do
    if type(k) == "number" and k > max then
      max = k
    end
  end
  return max
end
table.getn = table.getn or function(t)
  return #t
end
math.pow = math.pow or function(x, y)
  return x ^ y
end
math.atan2 = math.atan2 or function(y, x)
  return math.atan(y, x)
end
math.ldexp = math.ldexp or function(m, e)
  return m * 2.0 ^ e
end
math.log10 = math.log10 or function(x)
  return math.log(x, 10)
end
math.cosh = math.cosh or function(x)
  return (math.exp(x) + math.exp(-x)) / 2
end
math.sinh = math.sinh or function(x)
  return (math.exp(x) - math.exp(-x)) / 2
end
math.tanh = math.tanh or function(x)
  local a, b = math.exp(x), math.exp(-x)
  return (a - b) / (a + b)
end

local raw_tostring = tostring
tostring = function(value)
  if math.type(value) == "float" and value == math.floor(value) and value > -2 ^ 53 and value < 2 ^ 53 then
    return raw_tostring(math.tointeger(value))
  end
  return raw_tostring(value)
end

local raw_format = string.format
local INTEGER_SPECS = { d = true, i = true, c = true, o = true, x = true, X = true }
string.format = function(fmt, ...)
  if type(fmt) ~= "string" or not fmt:find("%", 1, true) then
    return raw_format(fmt, ...)
  end
  local args = table.pack(...)
  local index = 0
  for _, spec in fmt:gmatch("%%([-+ #0]*%d*%.?%d*)([%a%%])") do
    if spec ~= "%" then
      index = index + 1
      local value = args[index]
      if INTEGER_SPECS[spec] and math.type(value) == "float" then
        args[index] = value >= 0 and math.floor(value) or math.ceil(value)
      elseif spec == "s" and math.type(value) == "float" then
        args[index] = tostring(value)
      end
    end
  end
  return raw_format(fmt, table.unpack(args, 1, args.n))
end

function setfenv(fn, env)
  if type(fn) ~= "function" then
    if sucata and sucata._unsupported then
      sucata._unsupported("setfenv with a stack level", 3)
    end
    return nil
  end
  local i = 1
  while true do
    local name = debug.getupvalue(fn, i)
    if name == "_ENV" then
      debug.upvaluejoin(fn, i, function()
        return env
      end, 1)
      return fn
    elseif name == nil then
      return fn
    end
    i = i + 1
  end
end

function getfenv(fn)
  if type(fn) ~= "function" then
    return _G
  end
  local i = 1
  while true do
    local name, value = debug.getupvalue(fn, i)
    if name == "_ENV" then
      return value
    elseif name == nil then
      return _G
    end
    i = i + 1
  end
end

local function tobit(x)
  x = math.tointeger(x) or math.floor(x)
  x = x & 0xFFFFFFFF
  if x >= 0x80000000 then
    x = x - 0x100000000
  end
  return x
end

local function fold(op)
  return function(a, ...)
    local result = tobit(a)
    for i = 1, select("#", ...) do
      result = op(result, tobit((select(i, ...))))
    end
    return tobit(result)
  end
end

bit = {
  tobit = tobit,
  band = fold(function(a, b)
    return a & b
  end),
  bor = fold(function(a, b)
    return a | b
  end),
  bxor = fold(function(a, b)
    return a ~ b
  end),
  bnot = function(a)
    return tobit(~tobit(a))
  end,
  lshift = function(a, n)
    return tobit(tobit(a) << (tobit(n) & 31))
  end,
  rshift = function(a, n)
    return tobit((tobit(a) & 0xFFFFFFFF) >> (tobit(n) & 31))
  end,
  arshift = function(a, n)
    return tobit(math.floor(tobit(a) / 2 ^ (tobit(n) & 31)))
  end,
  tohex = function(a, n)
    return raw_format("%0" .. (n or 8) .. "x", tobit(a) & 0xFFFFFFFF)
  end,
}
