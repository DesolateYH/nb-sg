/**
 * 九域山脉 —— 每个域一条确定性山脊、两处山口、一条雪线。
 *
 * 为什么单独一层：old 地图的四环带只分难度，不含「地形」。跨域旅行、关隘绕行、
 * 世界地图标记都需要一个稳定的海拔读数；本层把山脊做成纯函数几何，不存状态、
 * 不进协议、不进存档。山脊由域在 3×3 格栅里的位置推导，九条各不相同但可复算。
 *
 * 所有查询对坏输入统一返回 null / 空带，绝不把 NaN 海拔送进渲染或寻路。
 */
import {
  PROVINCE_SIZE, ALL_PROVINCES, provinceCell, provinceAt, localAt, worldAt,
  regionAtWorld, provinceContentCounts, worldLandmarks, worldWaystations,
  type ProvinceId,
} from './worldBounds'
import type { RegionId } from './regions'

export type AltitudeBand = 'foot' | 'slope' | 'highland' | 'snow'

export interface RidgePoint {
  /** 域内局部坐标，[0, PROVINCE_SIZE] */
  x: number
  y: number
  /** 脊线在此处的海拔（米） */
  altitude: number
}

export interface MountainPass {
  id: string
  province: ProvinceId
  x: number
  y: number
  /** 山口横向半宽（局部坐标单位） */
  width: number
}

export interface MountainRange {
  id: ProvinceId
  name: string
  ridge: readonly RidgePoint[]
  passes: readonly MountainPass[]
  snowLine: number
}

const RANGE_NAMES: Record<ProvinceId, string> = {
  beimo: '寒岭', tianqiong: '凌霄脊', donglai: '日出峰',
  xichui: '万仞关山', zhongzhou: '巴郡北岭', donghai: '潮生屿脊',
  huoshan: '熔岩断脊', youxu: '冥山', nanjiang: '瘴岭',
}

/** 脊线离这条线越远海拔越低；超过该距离就是平地 */
const FALLOFF = PROVINCE_SIZE * 0.28
/** 山脚 / 山坡的高度分界，雪带另按各域雪线切 */
const FOOT_MAX = 600
const SLOPE_MAX = 1_500

function makeRange(id: ProvinceId): MountainRange {
  const cell = provinceCell(id)!
  const S = PROVINCE_SIZE
  const startX = 0.16 + cell.col * 0.02
  const startY = 0.24 + cell.row * 0.03
  const steps = 7
  const ridge: RidgePoint[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    ridge.push(Object.freeze({
      x: (startX + t * 0.66) * S,
      y: (startY + t * 0.48 + 0.05 * Math.sin(t * Math.PI)) * S,
      altitude: FOOT_MAX + 2_600 * Math.sin(t * Math.PI),
    }))
  }
  const passes: MountainPass[] = [0.22, 0.78].map((t, i) => {
    const p = ridge[Math.round(t * steps)]
    return Object.freeze({
      id: `${id}-pass-${i + 1}`, province: id,
      x: p.x, y: p.y, width: 320,
    })
  })
  // 北边的域雪线低（冷），南边高
  const snowLine = 2_200 + cell.row * 200
  return Object.freeze({
    id, name: RANGE_NAMES[id],
    ridge: Object.freeze(ridge), passes: Object.freeze(passes),
    snowLine,
  })
}

const RANGES = new Map<ProvinceId, MountainRange>()
for (const id of ALL_PROVINCES) RANGES.set(id, makeRange(id))

/** 域 id → 山脉；未知 id（含原型链键）返回 null */
export function mountainRangeOf(id: string): MountainRange | null {
  if (typeof id !== 'string') return null
  return RANGES.get(id as ProvinceId) ?? null
}

function localOk(lx: number, ly: number): boolean {
  return Number.isFinite(lx) && Number.isFinite(ly)
    && lx >= 0 && lx <= PROVINCE_SIZE && ly >= 0 && ly <= PROVINCE_SIZE
}

/** 点到线段的最近点：返回线上插值海拔与该点到线的距离 */
function projectOnRidge(
  ridge: readonly RidgePoint[], lx: number, ly: number,
): { altitude: number; distance: number } {
  let bestAltitude = 0
  let bestDistance = Infinity
  for (let i = 0; i < ridge.length - 1; i++) {
    const a = ridge[i]
    const b = ridge[i + 1]
    const vx = b.x - a.x
    const vy = b.y - a.y
    const len2 = vx * vx + vy * vy
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((lx - a.x) * vx + (ly - a.y) * vy) / len2))
    const px = a.x + t * vx
    const py = a.y + t * vy
    const d = Math.hypot(lx - px, ly - py)
    if (d < bestDistance) {
      bestDistance = d
      bestAltitude = a.altitude + t * (b.altitude - a.altitude)
    }
  }
  return { altitude: bestAltitude, distance: bestDistance }
}

/** 域内局部坐标的海拔（米）；脊线上最高，离开脊线线性衰减到 0 */
export function altitudeAt(id: string, lx: number, ly: number): number | null {
  const range = mountainRangeOf(id)
  if (!range || !localOk(lx, ly)) return null
  const { altitude, distance } = projectOnRidge(range.ridge, lx, ly)
  const alt = altitude * Math.max(0, 1 - distance / FALLOFF)
  return Number.isFinite(alt) ? alt : 0
}

/** 世界坐标的海拔；坐标换算完全交给 worldBounds */
export function altitudeAtWorld(x: number, y: number): number | null {
  const province = provinceAt(x, y)
  const local = localAt(x, y)
  if (!province || !local) return null
  return altitudeAt(province, local.lx, local.ly)
}

/** 高度带：雪线按域区分，不拿一个固定高度糊弄九域 */
export function altitudeBandOf(id: string, altitude: number): AltitudeBand {
  const range = mountainRangeOf(id)
  if (!range || !Number.isFinite(altitude) || altitude < FOOT_MAX) return 'foot'
  if (altitude < SLOPE_MAX) return 'slope'
  return altitude < range.snowLine ? 'highland' : 'snow'
}

/** 最近的山口；不在任何山口宽度内返回 null。返回副本，调用方改不动山脉数据 */
export function nearestPass(id: string, lx: number, ly: number): MountainPass | null {
  const range = mountainRangeOf(id)
  if (!range || !localOk(lx, ly)) return null
  let best: MountainPass | null = null
  let bestD = Infinity
  for (const pass of range.passes) {
    const d = Math.hypot(lx - pass.x, ly - pass.y)
    if (d <= pass.width && d < bestD) { best = pass; bestD = d }
  }
  return best ? { ...best } : null
}

/**
 * 两点间的攀登消耗：按 9 个采样点累计平均海拔，距离越远、海拔越高越贵。
 * 任一端越界或非有限就返回 null —— 半个域外的线段不该给出「看着合理」的代价。
 */
export function climbCostBetween(
  id: string, x1: number, y1: number, x2: number, y2: number,
): number | null {
  const range = mountainRangeOf(id)
  if (!range || !localOk(x1, y1) || !localOk(x2, y2)) return null
  const distance = Math.hypot(x2 - x1, y2 - y1)
  if (distance === 0) return 0
  const samples = 9
  let sum = 0
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1)
    const alt = altitudeAt(id, x1 + t * (x2 - x1), y1 + t * (y2 - y1))
    if (alt === null) return null
    sum += alt
  }
  const cost = distance * (1 + sum / samples / SLOPE_MAX)
  return Number.isFinite(cost) ? cost : null
}

export interface RangeBounds {
  minX: number; minY: number; maxX: number; maxY: number
}

/**
 * 沿一条局部线段均匀采样海拔。采样数必须在 [2, 64]：少于两点画不出剖面，
 * 多于 64 点既无收益又可能被坏调用方拿来做 DoS。任一点非法就整条返回 null。
 */
export function elevationProfile(
  id: string, x1: number, y1: number, x2: number, y2: number, samples = 9,
): number[] | null {
  const range = mountainRangeOf(id)
  if (!range || !localOk(x1, y1) || !localOk(x2, y2)) return null
  if (!Number.isInteger(samples) || samples < 2 || samples > 64) return null
  const out: number[] = []
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1)
    const alt = altitudeAt(id, x1 + t * (x2 - x1), y1 + t * (y2 - y1))
    if (alt === null) return null
    out.push(alt)
  }
  return out
}

/** 山脊包围盒，夹在域内。只有九域合法 id 才有读数 */
export function rangeBounds(id: string): RangeBounds | null {
  const range = mountainRangeOf(id)
  if (!range) return null
  let minX = Infinity; let minY = Infinity
  let maxX = -Infinity; let maxY = -Infinity
  for (const p of range.ridge) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y)
  }
  if (![minX, minY, maxX, maxY].every(Number.isFinite)) return null
  return {
    minX: Math.max(0, minX), minY: Math.max(0, minY),
    maxX: Math.min(PROVINCE_SIZE, maxX), maxY: Math.min(PROVINCE_SIZE, maxY),
  }
}

/** 按 id 取山口副本；原型链键与未知域不查 */
export function passById(id: string, passId: string): MountainPass | null {
  const range = mountainRangeOf(id)
  if (!range || typeof passId !== 'string') return null
  const found = range.passes.find((p) => p.id === passId)
  return found ? { ...found } : null
}

/** 山口挂到既有世界数据后的锚点：世界坐标与地带现算，邻近地标/驿站只取 id */
export interface MountainPassAnchor {
  id: string
  province: ProvinceId
  pass: MountainPass
  x: number
  y: number
  band: RegionId | null
  landmarkId: string | null
  waystationId: string | null
}

function nearestAnchorId(
  anchors: readonly { id: string; x: number; y: number }[], x: number, y: number,
): string | null {
  let best: string | null = null
  let bestD = Infinity
  for (const a of anchors) {
    const d = Math.hypot(a.x - x, a.y - y)
    if (Number.isFinite(d) && d < bestD) { bestD = d; best = a.id }
  }
  return best
}

/** 十八处山口的世界锚点。地标/驿站仍从 worldBounds 的旧表映射现算，本层不抄坐标 */
export function mountainPassAnchors(): MountainPassAnchor[] {
  const landmarks = worldLandmarks()
  const waystations = worldWaystations()
  const out: MountainPassAnchor[] = []
  for (const province of ALL_PROVINCES) {
    const range = RANGES.get(province)!
    for (const pass of range.passes) {
      const world = worldAt(province, pass.x, pass.y)
      if (!world) continue
      out.push({
        id: pass.id,
        province,
        pass: { ...pass },
        x: world.x,
        y: world.y,
        band: regionAtWorld(world.x, world.y),
        landmarkId: nearestAnchorId(landmarks, world.x, world.y),
        waystationId: nearestAnchorId(waystations, world.x, world.y),
      })
    }
  }
  return out
}

export interface MountainProvinceSummary {
  province: ProvinceId
  name: string
  snowLine: number
  passCount: number
  ridgeSpan: number
  landmarks: number
  waystations: number
  towns: number
}

/** 九域一行：山脉数据与既有内容普查逐域对齐 */
export function mountainProvinceSummary(): MountainProvinceSummary[] {
  const counts = provinceContentCounts()
  return ALL_PROVINCES.map((province, i) => {
    const range = RANGES.get(province)!
    const bounds = rangeBounds(province)!
    return {
      province,
      name: range.name,
      snowLine: range.snowLine,
      passCount: range.passes.length,
      ridgeSpan: bounds.maxX - bounds.minX,
      landmarks: counts[i].landmarks,
      waystations: counts[i].waystations,
      towns: counts[i].towns,
    }
  })
}
