/**
 * 域边界线段与关隘锚点 —— 把 3×3 九域大世界拆成可查询的边界几何。
 *
 * 大世界是旧「巴郡东郊」的 WORLD_SCALE 倍：九域按 3×3 格栅排布，每域仍是
 * 一块 9600² 的旧图大小。两域之间隔着一条**不可穿越**的线段，唯一能过去的
 * 点是线段中点的**关隘锚点**。本模块只负责几何：线段、锚点、格索引、按 id
 * 查询，全部是纯数据派生；通行判定与最短路留给后续模块，不进协议、不进存档。
 *
 * 坐标以大世界左上角为 (0,0)，x 向右、y 向下；域内局部坐标的换算在 R3 提供。
 */
import { MAP_H, MAP_W } from '../constants'

/** 大世界相对旧图的倍率 */
export const WORLD_SCALE = 3
/** 大世界边长：旧图 9600 × 3 */
export const GREATER_W = MAP_W * WORLD_SCALE
export const GREATER_H = MAP_H * WORLD_SCALE
/** 单域边长：仍是旧图大小 */
export const PROVINCE_SIZE = MAP_W
/** 每边几域：3×3 = 九域 */
export const GRID = 3
/** 大世界正中央（中州中心） */
export const WORLD_CENTER: Readonly<{ x: number; y: number }> = {
  x: GREATER_W / 2,
  y: GREATER_H / 2,
}

/** 域格索引：列、行均为 0..GRID-1 */
export interface ProvinceIndex {
  col: number
  row: number
}

export interface Point {
  x: number
  y: number
}

export type SegmentOrientation = 'vertical' | 'horizontal'

/**
 * 两域之间的一条内部边界。fixed 是分割轴上的固定坐标，lo/hi 是另一轴上的
 * 半开区间 [lo, hi)。gate 是关隘锚点（线段中点），是这条线上唯一可通行的点。
 */
export interface BorderSegment {
  id: string
  orientation: SegmentOrientation
  fixed: number
  lo: number
  hi: number
  /** 线段两侧的域（有序，仅用于展示，不含方向语义） */
  a: ProvinceIndex
  b: ProvinceIndex
  gate: Point
}

function cell(col: number, row: number): ProvinceIndex {
  return { col, row }
}

/** 稳定的域键，供表与日志使用 */
export function provinceKey(i: ProvinceIndex): string {
  return `r${i.row}c${i.col}`
}

/**
 * 全域内一点落在哪一域。非有限坐标或越界返回 null —— 调用方据此走安全回退，
 * 不把坏快照说成某个正当的域。
 */
export function provinceIndexAt(x: number, y: number): ProvinceIndex | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  if (x < 0 || x >= GREATER_W || y < 0 || y >= GREATER_H) return null
  return cell(
    Math.floor(x / PROVINCE_SIZE),
    Math.floor(y / PROVINCE_SIZE),
  )
}

/** 构造全部内部边界：竖线 GRID-1 条 × GRID 行，横线 GRID-1 条 × GRID 列，共 12 */
function buildSegments(): BorderSegment[] {
  const out: BorderSegment[] = []
  for (let c = 0; c < GRID - 1; c++) {
    const fixed = (c + 1) * PROVINCE_SIZE
    for (let row = 0; row < GRID; row++) {
      const lo = row * PROVINCE_SIZE
      const hi = (row + 1) * PROVINCE_SIZE
      out.push({
        id: `v-r${row}-c${c}`,
        orientation: 'vertical',
        fixed, lo, hi,
        a: cell(c, row),
        b: cell(c + 1, row),
        gate: { x: fixed, y: (lo + hi) / 2 },
      })
    }
  }
  for (let r = 0; r < GRID - 1; r++) {
    const fixed = (r + 1) * PROVINCE_SIZE
    for (let col = 0; col < GRID; col++) {
      const lo = col * PROVINCE_SIZE
      const hi = (col + 1) * PROVINCE_SIZE
      out.push({
        id: `h-r${r}-c${col}`,
        orientation: 'horizontal',
        fixed, lo, hi,
        a: cell(col, r),
        b: cell(col, r + 1),
        gate: { x: (lo + hi) / 2, y: fixed },
      })
    }
  }
  return out
}

/** 全部内部边界线段（冻结缓存，逐次调用同一批对象，便于按引用比较） */
const SEGMENTS: readonly BorderSegment[] = buildSegments()
export function borderSegments(): readonly BorderSegment[] {
  return SEGMENTS
}

const BY_ID = new Map<string, BorderSegment>(SEGMENTS.map((s) => [s.id, s]))
/** 按 id 查线段；非字符串 / 未知 id / 原型链键返回 null */
export function segmentById(id: string): BorderSegment | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 离关隘多近算「在关隘口」。门的通行判定与渲染共用这一个阈值 */
export const GATE_RADIUS = 200

/**
 * 把坐标夹回大世界内。合法值只收窄到 [0, 边长-1]，保证仍落在某个域里；
 * NaN / Infinity 一律回退到世界中心 —— 坏快照不该被说成某个边角域。
 */
export function clampToWorld(x: number, y: number): Point {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { ...WORLD_CENTER }
  return {
    x: Math.min(Math.max(0, x), GREATER_W - 1),
    y: Math.min(Math.max(0, y), GREATER_H - 1),
  }
}

/** 一点到某条边界线段所在直线的垂距；非有限坐标或未知线段返回 Infinity */
export function distanceToBorder(x: number, y: number, s: BorderSegment): number {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !s) return Infinity
  return s.orientation === 'vertical' ? Math.abs(x - s.fixed) : Math.abs(y - s.fixed)
}

/**
 * 点是否落在某个关隘口。半径内返回那条线段（唯一最近者），否则 null。
 * 关隘间的距离远大于半径，不会同时命中两条。
 */
export function gateAt(x: number, y: number, radius = GATE_RADIUS): BorderSegment | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)
    || !Number.isFinite(radius) || radius < 0) return null
  let best: BorderSegment | null = null
  let bestD = radius
  for (const s of SEGMENTS) {
    const d = Math.hypot(x - s.gate.x, y - s.gate.y)
    if (d <= bestD) {
      best = s
      bestD = d
    }
  }
  return best
}
