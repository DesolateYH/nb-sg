/**
 * 九域大世界坐标系 —— 把旧的 9600×9600「巴郡东郊」放大成 3×3 格栅的大世界。
 *
 * 为什么要单独一层：旧地图的所有几何（ringAt 四环带、障碍、刷怪点、地标）都在
 * 4800×4800 为原点的局部坐标里。大世界不重写这些判定，而是给每个域一个局部原点，
 * 让老函数拿到局部坐标就能继续用。坐标换算集中在这里，其它模块（关隘、海岸线、
 * 迷雾、地图标记）都引用本层的常量与函数，避免各自写一套 9600 与 14400。
 *
 * ⚠ 九域的 id / 中文名 / 格栅排布均出自 run5 蓝图，属 demo 自创数据；不进协议、
 * 不进存档。旧地图原样成为中州·巴郡，老存档的坐标不需要迁移。
 */
import { MAP_W, MAP_H, CENTER_X, CENTER_Y } from '../constants'
import { ringAt } from '../map'
import { WAYSTATIONS } from '../waystation'
import { regionAt, type RegionId } from './regions'
import { LANDMARKS, landmarkPos } from './landmarks'
import { worldAtlas } from './atlas'

/** 大世界每边有几个域 */
export const WORLD_SCALE = 3
/** 一个域的边长（等于旧地图边长） */
export const PROVINCE_SIZE = MAP_W
/** 大世界总宽 / 总高 */
export const GREATER_W = PROVINCE_SIZE * WORLD_SCALE
export const GREATER_H = MAP_H * WORLD_SCALE
/** 大世界中心 = 中州中心 = 旧地图中心平移到中州局部原点 */
export const WORLD_CENTER = {
  x: PROVINCE_SIZE + CENTER_X,
  y: PROVINCE_SIZE + CENTER_Y,
} as const

/** 九域 id（ASCII，便于做 Map 键与存档兼容） */
export type ProvinceId =
  | 'beimo' | 'tianqiong' | 'donglai'
  | 'xichui' | 'zhongzhou' | 'donghai'
  | 'huoshan' | 'youxu' | 'nanjiang'

/** 格栅单元：col 向东递增，row 向南递增 */
export interface ProvinceCell { col: number; row: number }
/** 域内（局部）坐标：与原旧地图同一坐标系，[0, PROVINCE_SIZE] */
export interface LocalPoint { lx: number; ly: number }
/** 大世界坐标：[0, GREATER_W] */
export interface WorldPoint { x: number; y: number }

/** 3×3 格栅，row 优先。顺序即九域图志的默认阅读顺序 */
export const PROVINCE_GRID: readonly (readonly ProvinceId[])[] = [
  ['beimo', 'tianqiong', 'donglai'],
  ['xichui', 'zhongzhou', 'donghai'],
  ['huoshan', 'youxu', 'nanjiang'],
] as const

export const ALL_PROVINCES: readonly ProvinceId[] = PROVINCE_GRID.flat() as ProvinceId[]

const CELL_OF = new Map<ProvinceId, ProvinceCell>()
for (let row = 0; row < WORLD_SCALE; row++) {
  for (let col = 0; col < WORLD_SCALE; col++) {
    CELL_OF.set(PROVINCE_GRID[row][col], { col, row })
  }
}

/** id → 格索引。未知 id / 原型链键返回 null */
export function provinceCell(id: string): ProvinceCell | null {
  if (typeof id !== 'string') return null
  return CELL_OF.get(id as ProvinceId) ?? null
}

/** 格索引 → id。越界或非整数返回 null */
export function provinceAtCell(col: number, row: number): ProvinceId | null {
  if (!Number.isInteger(col) || !Number.isInteger(row)) return null
  if (col < 0 || col >= WORLD_SCALE || row < 0 || row >= WORLD_SCALE) return null
  return PROVINCE_GRID[row][col] ?? null
}

/** 大世界坐标落在哪个域。非有限 / 越界返回 null；边界上的点归右/下的域 */
export function provinceAt(x: number, y: number): ProvinceId | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  if (x < 0 || y < 0 || x > GREATER_W || y > GREATER_H) return null
  const col = Math.min(WORLD_SCALE - 1, Math.floor(x / PROVINCE_SIZE))
  const row = Math.min(WORLD_SCALE - 1, Math.floor(y / PROVINCE_SIZE))
  return provinceAtCell(col, row)
}

/** 大世界坐标 → 所在域的局部坐标（旧地图坐标系） */
export function localAt(x: number, y: number): LocalPoint | null {
  const cell = provinceCellRaw(x, y)
  if (!cell) return null
  return { lx: x - cell.col * PROVINCE_SIZE, ly: y - cell.row * PROVINCE_SIZE }
}

/** 域 id + 局部坐标 → 大世界坐标。未知 id / 非有限 / 局部越界返回 null */
export function worldAt(id: string, lx: number, ly: number): WorldPoint | null {
  const cell = provinceCell(id)
  if (!cell || !Number.isFinite(lx) || !Number.isFinite(ly)) return null
  if (lx < 0 || lx > PROVINCE_SIZE || ly < 0 || ly > PROVINCE_SIZE) return null
  return { x: cell.col * PROVINCE_SIZE + lx, y: cell.row * PROVINCE_SIZE + ly }
}

/** 四邻（北/西/东/南），顺序固定便于路线推导。角域不足四个；未知 id 返回 null */
export function neighborProvinces(id: string): ProvinceId[] | null {
  const cell = provinceCell(id)
  if (!cell) return null
  const dirs: ReadonlyArray<readonly [number, number]> = [
    [0, -1], [-1, 0], [1, 0], [0, 1],
  ]
  const out: ProvinceId[] = []
  for (const [dc, dr] of dirs) {
    const n = provinceAtCell(cell.col + dc, cell.row + dr)
    if (n) out.push(n)
  }
  return out
}

/** 旧表里的一个实体挂到大世界后的锚点：保留原 id / 名字 / 地带，再标出所属域 */
export interface WorldAnchor {
  id: string
  name: string
  band: RegionId
  province: ProvinceId
  x: number
  y: number
}

/**
 * 旧地图（中州·巴郡）坐标 → 大世界坐标。
 *
 * 旧地图的定义域是 [0, 9600) —— 右/下边恰好 9600 的点是与邻域共用的界，
 * 按 provinceAt 的规则归右/下的域（东海 / 南疆）。把这样的点硬塞进中州会
 * 得到一个 provinceAt 认不回中州的世界坐标，往返直接断掉，所以这里必须拒绝。
 */
export function oldMapToWorld(x: number, y: number): WorldPoint | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  if (x < 0 || y < 0 || x >= PROVINCE_SIZE || y >= PROVINCE_SIZE) return null
  return worldAt('zhongzhou', x, y)
}

/** 大世界坐标 → 旧地图坐标；只有中州内的点才可逆，其它八域返回 null */
export function worldToOldMap(x: number, y: number): LocalPoint | null {
  if (provinceAt(x, y) !== 'zhongzhou') return null
  return localAt(x, y)
}

/** 世界点落在哪个旧地带。先换局部坐标再交给唯一的 ringAt 判定 */
export function regionAtWorld(x: number, y: number): RegionId | null {
  const local = localAt(x, y)
  return local ? (regionAt(local.lx, local.ly)?.id ?? null) : null
}

/** 既有地标挂到大世界。坐标由 landmarkPos 现算，绝不在本层抄一份 */
export function worldLandmarks(): WorldAnchor[] {
  return LANDMARKS.map((l) => {
    const p = landmarkPos(l)
    const w = oldMapToWorld(p.x, p.y)!
    return { id: l.id, name: l.name, band: l.band, province: 'zhongzhou', x: w.x, y: w.y }
  })
}

/** 既有驿站挂到大世界。band 仍由 ringAt 现算，与 census 同一口径 */
export function worldWaystations(): WorldAnchor[] {
  return WAYSTATIONS.map((w) => {
    const world = oldMapToWorld(w.x, w.y)!
    return {
      id: w.id, name: w.name, band: ringAt(w.x, w.y),
      province: 'zhongzhou', x: world.x, y: world.y,
    }
  })
}

/** 九域内容普查行数：每域一行，统计旧表里的地标 / 驿站 / 城镇 */
export function provinceContentCounts(): Array<{
  province: ProvinceId; landmarks: number; waystations: number; towns: number
}> {
  const rows = ALL_PROVINCES.map((province) => ({
    province, landmarks: 0, waystations: 0, towns: 0,
  }))
  const byId = new Map(rows.map((r) => [r.province, r]))
  for (const a of worldLandmarks()) byId.get(a.province)!.landmarks++
  for (const a of worldWaystations()) byId.get(a.province)!.waystations++
  for (const t of worldAtlas().towns) {
    const w = oldMapToWorld(t.x, t.y)
    const province = w ? provinceAt(w.x, w.y) : null
    if (province) byId.get(province)!.towns++
  }
  return rows
}

/** 坐标非有限、或落在大世界矩形之外时，返回这个安全哨兵 */
export type WorldEdge = 'north' | 'west' | 'east' | 'south' | 'interior' | 'outside'

/** 有限且落在 [0, GREATER_W] × [0, GREATER_H] 内才算界内（边界本身算界内） */
export function worldInBounds(x: number, y: number): boolean {
  return Number.isFinite(x) && Number.isFinite(y)
    && x >= 0 && x <= GREATER_W && y >= 0 && y <= GREATER_H
}

/**
 * 把任意读数拉回有效世界范围。坏快照里的非有限读数不能原样流到渲染层
 * （会画出 NaN 多边形）：NaN 退回世界中心，±Infinity 按方向夹到对应的外缘，
 * 有限值只做夹取，不改写有效输入。
 */
function clampAxis(v: number, hi: number, center: number): number {
  if (Number.isNaN(v)) return center
  if (v === -Infinity) return 0
  if (v === Infinity) return hi
  return Math.min(hi, Math.max(0, v))
}

export function clampToWorld(x: number, y: number): WorldPoint {
  return {
    x: clampAxis(x, GREATER_W, WORLD_CENTER.x),
    y: clampAxis(y, GREATER_H, WORLD_CENTER.y),
  }
}

/** 到大世界最近外缘的距离。界外 / 非有限一律 0 —— 没有「负距离」这种读数 */
export function edgeDistance(x: number, y: number): number {
  if (!worldInBounds(x, y)) return 0
  return Math.min(x, y, GREATER_W - x, GREATER_H - y)
}

/** 最近的是哪条外缘。恰好在正中心（最远点）时记作 interior */
export function nearestBorder(x: number, y: number): { edge: WorldEdge; distance: number } {
  if (!worldInBounds(x, y)) return { edge: 'outside', distance: 0 }
  const d = edgeDistance(x, y)
  if (d >= Math.min(GREATER_W, GREATER_H) / 2) return { edge: 'interior', distance: d }
  let edge: WorldEdge = 'west'
  let best = x
  if (GREATER_W - x < best) { edge = 'east'; best = GREATER_W - x }
  if (y < best) { edge = 'north'; best = y }
  if (GREATER_H - y < best) { edge = 'south'; best = GREATER_H - y }
  return { edge, distance: best }
}

/** 局部点是否贴着域边界（eps 容差）。关隘锚点常落在边界上，需要容差判定 */
export function isProvinceEdge(lx: number, ly: number, eps = 0): boolean {
  if (!Number.isFinite(lx) || !Number.isFinite(ly)) return false
  if (!Number.isFinite(eps) || eps < 0) return false
  return lx <= eps || lx >= PROVINCE_SIZE - eps
    || ly <= eps || ly >= PROVINCE_SIZE - eps
}

/** provinceAt 的内部版：返回格而不是 id，供 localAt 复用 */
function provinceCellRaw(x: number, y: number): ProvinceCell | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  if (x < 0 || y < 0 || x > GREATER_W || y > GREATER_H) return null
  return {
    col: Math.min(WORLD_SCALE - 1, Math.floor(x / PROVINCE_SIZE)),
    row: Math.min(WORLD_SCALE - 1, Math.floor(y / PROVINCE_SIZE)),
  }
}
