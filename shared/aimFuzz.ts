/**
 * 点地落点的溢出 fuzz 支撑层（纯函数，不碰 DOM / 协议 / 存档）。
 *
 * 既有 shared/aim.ts 的 clampToRange 已经用「先按最大分量缩放再求长度」挡住了
 * 大坐标平方溢出。这一层不重写那条权威规则，只补三件事：
 *   1. 一个同样抗溢出的「距离」读数，供 fuzz 断言落点确实被夹在射程内；
 *   2. 地图尺寸净化，坏 map 不把落点算成 NaN；
 *   3. 落点包装 + 审计用的不变量判定，全部委托 clampToRange，口径不漂移。
 *
 * ⚠ 默认地图尺寸与阈值都是 demo 自创；权威夹取规则仍在 shared/aim.ts。
 */
import { clampToRange } from './aim'
import { BAJUN_EAST, type MapDef } from './map'

export interface AimMap {
  width: number
  height: number
}

/** 坏地图尺寸退化成 9600×9600（旧图边长），不给 NaN / 负数进夹取。 */
export function normalizeAimMap(map: AimMap | null | undefined): AimMap {
  const w = map && Number.isFinite(map.width) && map.width > 0 ? map.width : 9600
  const h = map && Number.isFinite(map.height) && map.height > 0 ? map.height : 9600
  return { width: w, height: h }
}

/**
 * 抗溢出的欧氏距离。先按最大分量缩到 1 附近再求长度，避免 dx²+dy² 溢出；
 * 非有限分量归 0，结果仍溢出时封顶到 Number.MAX_VALUE。
 */
export function aimDistance(dx: number, dy: number): number {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 0
  const s = Math.max(Math.abs(dx), Math.abs(dy))
  if (s === 0) return 0
  const n = Math.hypot(dx / s, dy / s)
  const d = s * n
  if (!Number.isFinite(d)) return Number.MAX_VALUE
  return d
}

/**
 * 落点包装：地图尺寸先净化，剩下的夹取完全委托权威 clampToRange。
 * 这样 fuzz 断言与服务端 / 特效画的是同一条规则，不会出现两套口径。
 */
export function aimLanding(
  map: AimMap | null | undefined,
  px: number, py: number, facing: number, range: number,
  tx?: number, ty?: number,
): { x: number; y: number } {
  return clampToRange(normalizeAimMap(map), px, py, facing, range, tx, ty)
}

/** 落点是否有限且落在图内（含边界）。 */
export function aimLandingInBounds(
  map: AimMap | null | undefined, point: { x: number; y: number } | null | undefined,
): boolean {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false
  const m = normalizeAimMap(map)
  return point.x >= 0 && point.x <= m.width && point.y >= 0 && point.y <= m.height
}

/** 抗溢出的单位方向；零向量 / 非有限分量返回零向量，绝不产 NaN。 */
export function aimUnit(dx: number, dy: number): { x: number; y: number } {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return { x: 0, y: 0 }
  const s = Math.max(Math.abs(dx), Math.abs(dy))
  if (s === 0) return { x: 0, y: 0 }
  const ux = dx / s
  const uy = dy / s
  const n = Math.hypot(ux, uy)
  if (!Number.isFinite(n) || n === 0) return { x: 0, y: 0 }
  return { x: ux / n, y: uy / n }
}

/** 目标是否在射程内；坏坐标 / 坏射程一律关门（false）。 */
export function aimWithinRange(dx: number, dy: number, range: number): boolean {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return false
  if (!Number.isFinite(range) || range < 0) return false
  return aimDistance(dx, dy) <= range
}

export interface AimLandingInfo {
  point: { x: number; y: number }
  /** 原始目标是否在射程外（退化成沿朝向端点时按"在端点"处理） */
  rangeLimited: boolean
  inBounds: boolean
}

/**
 * 落点诊断：point 仍来自权威 clampToRange，另外报告原始目标是否超程、
 * 落点是否落在图内。判定用原始目标距离而非落点距离，避免浮点误差把
 * 恰好贴着射程边界的目标误报成"被夹过"。
 */
export function aimLandingInfo(
  map: AimMap | null | undefined,
  px: number, py: number, facing: number, range: number,
  tx?: number, ty?: number,
): AimLandingInfo {
  const point = aimLanding(map, px, py, facing, range, tx, ty)
  const m = normalizeAimMap(map)
  const sx = Number.isFinite(px) ? px : m.width / 2
  const sy = Number.isFinite(py) ? py : m.height / 2
  const has = tx !== undefined && ty !== undefined &&
    Number.isFinite(tx) && Number.isFinite(ty)
  const wanted = has ? aimDistance(tx! - sx, ty! - sy) : range
  return {
    point,
    rangeLimited: wanted > range,
    inBounds: aimLandingInBounds(map, point),
  }
}

// ---------- 与既有落点数据的集成 ----------

export interface AimFxInput {
  x: number
  y: number
  facing: number
  tx?: number
  ty?: number
}

/**
 * 直接用现成 BAJUN_EAST 地图包一层落点，形状与 client/render/Effects.ts 的
 * groundAoeLanding 入参一致（fx.x/y/facing/tx/ty）—— 两端从同一 fx 得到同一落点。
 */
export function aimFxLanding(
  fx: AimFxInput | null | undefined, range: number,
): { x: number; y: number } {
  if (!fx || typeof fx !== 'object') return { x: 0, y: 0 }
  return aimLanding(BAJUN_EAST, fx.x, fx.y, fx.facing, range, fx.tx, fx.ty)
}

export interface AimFxCompare {
  point: { x: number; y: number }
  reference: { x: number; y: number }
  matches: boolean
  inRange: boolean
}

/**
 * 把 fuzz 包装与权威 clampToRange 逐位比对，并附带"目标是否在射程内"。
 * 没带有效目标时走退化端点，按在射程内处理。
 */
export function aimFxCompare(
  fx: AimFxInput | null | undefined, range: number,
): AimFxCompare {
  const point = aimFxLanding(fx, range)
  const reference = clampToRange(
    BAJUN_EAST, fx?.x ?? 0, fx?.y ?? 0, fx?.facing ?? 0, range, fx?.tx, fx?.ty,
  )
  const has = !!fx && fx.tx !== undefined && fx.ty !== undefined &&
    Number.isFinite(fx.tx) && Number.isFinite(fx.ty)
  return {
    point,
    reference,
    matches: point.x === reference.x && point.y === reference.y,
    inRange: has ? aimWithinRange(fx!.tx! - fx!.x, fx!.ty! - fx!.y, range) : true,
  }
}

// ---------- 派生 / 呈现 ----------

export interface AimLandingRow {
  name: string
  value: string
  tone: 'good' | 'warn' | 'bad' | 'muted'
}

/** 落点四格读数：落点坐标 / 是否超程 / 目标是否在射程内 / 落点是否在图内。 */
export function aimLandingRows(
  fx: AimFxInput | null | undefined, range: number,
): AimLandingRow[] {
  if (!fx || typeof fx !== 'object') return []
  const info = aimLandingInfo(
    BAJUN_EAST, fx.x, fx.y, fx.facing, range, fx.tx, fx.ty,
  )
  const cmp = aimFxCompare(fx, range)
  return [
    { name: '落点', value: `${info.point.x}, ${info.point.y}`, tone: 'good' },
    { name: '超程', value: info.rangeLimited ? '是' : '否',
      tone: info.rangeLimited ? 'warn' : 'muted' },
    { name: '射程内', value: cmp.inRange ? '是' : '否',
      tone: cmp.inRange ? 'good' : 'bad' },
    { name: '图内', value: info.inBounds ? '是' : '否',
      tone: info.inBounds ? 'good' : 'bad' },
  ]
}

/** 一行落点概览文案。 */
export function aimLandingText(
  fx: AimFxInput | null | undefined, range: number,
): string {
  return aimLandingRows(fx, range).map((r) => `${r.name} ${r.value}`).join(' · ')
}
