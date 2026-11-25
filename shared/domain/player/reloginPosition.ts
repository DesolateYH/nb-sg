/**
 * 重登落点守门 —— 把「候选坐标」收敛到一个一定有限、一定在图内的落点。
 *
 * 为什么单独一层：位置本身不进存档（见 profile.ts 的类型注释），重登时按出生点
 * 建角色；但出生点来自地图数据，候选坐标也可能来自任何外部入口。它们一旦是
 * NaN / Infinity / 越界值，玩家会出生在渲染与寻路都读不懂的地方，而且不会抛错。
 * 本层是纯函数：域层只做判定，不改协议、不改存档 schema。
 *
 * demo 自创的只有 source 两态命名；守门口径与 domain 层其它净化函数一致。
 */
export interface MapExtent { width: number; height: number }
export interface Point { x: number; y: number }

export type ReloginSource = 'candidate' | 'spawn'

export interface SafePosition extends Point {
  source: ReloginSource
}

function finiteIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}

/** 外部对象可能是带抛错 getter 的 Proxy；读不到就当这列不存在 */
function readProp(obj: unknown, key: string): unknown {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return undefined
  try { return (obj as Record<string, unknown>)[key] } catch { return undefined }
}

/**
 * 出生点兜底：图内有限就用它，否则回地图中心；地图尺寸本身坏了再退到 (0,0)。
 * 返回的永远是新对象，调用方改不动共享地图数据。
 */
export function spawnOrDefault(spawn: unknown, map: MapExtent): Point {
  const rawW = readProp(map, 'width')
  const rawH = readProp(map, 'height')
  const width = finiteIn(rawW, 0, Number.MAX_VALUE) ? rawW : 0
  const height = finiteIn(rawH, 0, Number.MAX_VALUE) ? rawH : 0
  const center = { x: width / 2, y: height / 2 }
  if (!spawn || typeof spawn !== 'object') return center
  if (!Object.prototype.hasOwnProperty.call(spawn, 'x')
    || !Object.prototype.hasOwnProperty.call(spawn, 'y')) return center
  const x = readProp(spawn, 'x')
  const y = readProp(spawn, 'y')
  if (!finiteIn(x, 0, width) || !finiteIn(y, 0, height)) return center
  return { x, y }
}

/**
 * 从地图定义里取出生点：字段也要经 readProp，坏 getter 不能直接抛进入场路径。
 * MapDef 的 spawnX/spawnY 字段名与这里通用的 x/y 不同，故单独收口一处。
 */
export function spawnFromMap(
  map: MapExtent & { spawnX?: unknown; spawnY?: unknown },
): Point {
  return spawnOrDefault({ x: readProp(map, 'spawnX'), y: readProp(map, 'spawnY') }, map)
}

/**
 * 重登落点：合法候选（自有有限坐标、在图内、可选 walkable 判据为真）原位复归，
 * 否则回出生点。候选带原型链坐标不算合法，坏判据抛错按不可行走处理。
 */
export function safeReloginPosition(
  candidate: unknown,
  spawn: unknown,
  map: MapExtent,
  walkable?: (x: number, y: number) => boolean,
): SafePosition {
  const fallback = spawnOrDefault(spawn, map)
  const rawW = readProp(map, 'width')
  const rawH = readProp(map, 'height')
  const width = finiteIn(rawW, 0, Number.MAX_VALUE) ? rawW : 0
  const height = finiteIn(rawH, 0, Number.MAX_VALUE) ? rawH : 0
  if (candidate && typeof candidate === 'object'
    && Object.prototype.hasOwnProperty.call(candidate, 'x')
    && Object.prototype.hasOwnProperty.call(candidate, 'y')) {
    const x = readProp(candidate, 'x')
    const y = readProp(candidate, 'y')
    if (finiteIn(x, 0, width) && finiteIn(y, 0, height)) {
      let ok = true
      if (typeof walkable === 'function') {
        try { ok = walkable(x, y) === true } catch { ok = false }
      }
      if (ok) return { x, y, source: 'candidate' }
    }
  }
  // 出生点已由 spawnOrDefault 校验为图内有限值，直接采用即可。
  return { x: fallback.x, y: fallback.y, source: 'spawn' }
}
