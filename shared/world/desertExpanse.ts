/**
 * 北漠·大沙漠 —— 沙丘高度场、绿洲表与跋涉代价。
 *
 * 全部是纯数据/纯函数派生，不进协议、不进存档、不改四带几何：沙丘高度由坐标
 * 解析式现算（不烤一张图），绿洲是静态表，代价由「直线距离 × 途中沙丘阻力」
 * 得出。后续关隘 / 跨域旅行要算穿越沙漠的花费时，认这里的函数，不各自抄公式。
 *
 * ⚠ 沙丘波长、绿洲坐标与补给数值都是 demo 自创（官方没有北漠细节）。
 */
import { MAP_H, MAP_W } from '../constants'

/** 沙丘波长（px）：一个正弦波的距离。700 让一屏里能看见数道起伏。 */
export const DUNE_WAVE = 700

/**
 * 沙丘高度 [-1,1]。两条不同频率的正弦叠加，避免"每隔 700px 一座同样的丘"。
 * 非有限坐标按 0 处理 —— 坏快照不该让高度场产出 NaN 污染整个代价计算。
 */
export function duneHeightAt(x: number, y: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 0
  return 0.55 * Math.sin(x / DUNE_WAVE)
    + 0.45 * Math.cos(y / (DUNE_WAVE * 1.7))
}

/** 局部坡度（相邻一格的高度差绝对值之和），恒非负。 */
export function duneSlopeAt(x: number, y: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 0
  const h = duneHeightAt(x, y)
  return Math.abs(duneHeightAt(x + 1, y) - h)
    + Math.abs(duneHeightAt(x, y + 1) - h)
}

/**
 * 跋涉阻力倍率 ≥ 1：走平地是 1，爬沙丘更贵。放大系数把 ~0.002 的坡度
 * 抬到 1..5 的可读区间，让"翻丘比绕路贵"在选择路线时真的成立。
 */
export function duneResistanceAt(x: number, y: number): number {
  return 1 + duneSlopeAt(x, y) * 2000
}

export interface Oasis {
  id: string
  name: string
  x: number
  y: number
  /** 日供水量（demo 自创），供补给消耗用 */
  water: number
}

/** 绿洲静态表，坐标为北漠域内局部坐标（0..MAP_W / 0..MAP_H）。 */
export const OASES: readonly Oasis[] = [
  { id: 'quanyan', name: '泉眼', x: 1200, y: 1500, water: 60 },
  { id: 'yueya', name: '月牙泉', x: 4200, y: 900, water: 45 },
  { id: 'shijing', name: '石井', x: 2400, y: 4800, water: 80 },
  { id: 'fengshi', name: '风蚀井', x: 7000, y: 2500, water: 30 },
  { id: 'beiquan', name: '北泉', x: 8500, y: 7800, water: 55 },
] as const

/** 离 (x,y) 最近的绿洲及其直线距离。距离相同时取表中靠前者。 */
export function nearestOasis(
  x: number, y: number,
): { oasis: Oasis; distance: number } | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  let best: Oasis | null = null
  let bestDist = Infinity
  for (const o of OASES) {
    const d = Math.hypot(o.x - x, o.y - y)
    if (!Number.isFinite(d)) continue
    if (d < bestDist) {
      best = o
      bestDist = d
    }
  }
  return best ? { oasis: best, distance: bestDist } : null
}

/**
 * 穿越沙丘的跋涉代价：直线距离 × 途中点的阻力。取中点而不是逐点积分 ——
 * 路线提示只需要一个稳定的相对数，逐点积分会把路径差异放大到不可读。
 * 往返同中点，代价对称；非有限坐标一律返回 0（不产出假代价）。
 */
export function desertTravelCost(
  x1: number, y1: number, x2: number, y2: number,
): number {
  if (![x1, y1, x2, y2].every(Number.isFinite)) return 0
  const dist = Math.hypot(x2 - x1, y2 - y1)
  if (!Number.isFinite(dist)) return 0
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2
  return dist * duneResistanceAt(midX, midY)
}
