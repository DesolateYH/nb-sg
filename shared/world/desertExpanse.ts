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
import {
  provinceAt, provinceLocal, worldPosOf, type ProvinceId,
} from './provinces'

/** 沙丘波长（px）：一个正弦波的距离。700 让一屏里能看见数道起伏。 */
export const DUNE_WAVE = 700

/** 沙域坐标守门：只认 [0,MAP_W] × [0,MAP_H] 内的有限坐标。 */
export function inDesert(x: number, y: number): boolean {
  return Number.isFinite(x) && Number.isFinite(y)
    && x >= 0 && y >= 0 && x <= MAP_W && y <= MAP_H
}

/**
 * 沙丘高度 [-1,1]。两条不同频率的正弦叠加，避免"每隔 700px 一座同样的丘"。
 * 域外 / 非有限坐标按 0 处理 —— 坏快照不该让高度场产出 NaN 或把域外的
 * 坐标当成真沙丘（极大有限数会让 dist 溢出成 Infinity 污染整个代价计算）。
 */
export function duneHeightAt(x: number, y: number): number {
  if (!inDesert(x, y)) return 0
  return 0.55 * Math.sin(x / DUNE_WAVE)
    + 0.45 * Math.cos(y / (DUNE_WAVE * 1.7))
}

/** 局部坡度（相邻一格的高度差绝对值之和），恒非负。 */
export function duneSlopeAt(x: number, y: number): number {
  if (!inDesert(x, y)) return 0
  const h = duneHeightAt(x, y)
  // 差分邻点夹在图内：边界处若让 x+1 越界，duneHeightAt 会按 0 回退，
  // 凭空造出一道陡崖，把边界附近的跋涉代价放大几百倍。
  const nx = Math.min(MAP_W, x + 1)
  const ny = Math.min(MAP_H, y + 1)
  return Math.abs(duneHeightAt(nx, y) - h)
    + Math.abs(duneHeightAt(x, ny) - h)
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
  if (!inDesert(x, y)) return null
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
  if (!inDesert(x1, y1) || !inDesert(x2, y2)) return 0
  const dist = Math.hypot(x2 - x1, y2 - y1)
  if (!Number.isFinite(dist)) return 0
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2
  return dist * duneResistanceAt(midX, midY)
}

/**
 * 沙暴锋面风险 [0,1]：一条沿 (x+y) 方向推进的正弦带，tick 决定相位。
 * tick 是服务器权威计数（不是墙上时间），因此两端可各算各的、无需同步报文。
 * 坏 tick / 域外坐标返回 0。
 */
export function sandstormAt(x: number, y: number, tick: number): number {
  if (!inDesert(x, y) || !Number.isFinite(tick) || tick < 0) return 0
  const phase = (x + y) / 1400 - tick / 30
  return (Math.sin(phase) + 1) / 2
}

/** 跋涉补给：按代价整格向上取水量，上限 99 —— 极端代价不该要求无限水。 */
export function desertSupplyNeed(cost: number): number {
  // NaN 是坏值按 0；+Infinity 是"代价大到没边"，按上限 99 处理而不是当 0 放行。
  if (Number.isNaN(cost) || cost <= 0) return 0
  if (!Number.isFinite(cost)) return 99
  return Math.min(99, Math.ceil(cost / 500))
}

// ---------- 与九域全域坐标的集成 ----------

/** 沙漠整体落在北漠域；本模块所有局部坐标都相对这一域。 */
export const DESERT_PROVINCE: ProvinceId = 'beimo'

/** 全域坐标若落在北漠，拆出域内局部坐标；否则返回 null（不伪造一个沙漠点）。 */
function desertLocalAt(x: number, y: number): { x: number; y: number } | null {
  const p = provinceAt(x, y)
  if (!p || p.id !== DESERT_PROVINCE) return null
  return provinceLocal(x, y)
}

/** 绿洲的局部坐标 → 全域坐标，沿用 worldPosOf 的同一套格栅口径。 */
export function desertWorldOasis(o: Oasis): { x: number; y: number } {
  return worldPosOf(DESERT_PROVINCE, o.x, o.y) ?? { x: 0, y: 0 }
}

/** 全域坐标上的沙暴风险：只在北漠有意义，其余域恒 0。 */
export function desertAtWorld(x: number, y: number, tick: number): number {
  const local = desertLocalAt(x, y)
  return local ? sandstormAt(local.x, local.y, tick) : 0
}

/** 全域坐标下的沙漠跋涉代价；任一端不在北漠则返回 null（跨域要走关隘图）。 */
export function desertTravelCostWorld(
  x1: number, y1: number, x2: number, y2: number,
): number | null {
  const a = desertLocalAt(x1, y1)
  const b = desertLocalAt(x2, y2)
  if (!a || !b) return null
  return desertTravelCost(a.x, a.y, b.x, b.y)
}

/** 全域坐标找最近绿洲，返回全域距离；不在北漠返回 null。 */
export function nearestOasisWorld(
  x: number, y: number,
): { oasis: Oasis; distance: number } | null {
  const local = desertLocalAt(x, y)
  if (!local) return null
  const found = nearestOasis(local.x, local.y)
  if (!found) return null
  const world = desertWorldOasis(found.oasis)
  return { oasis: found.oasis, distance: Math.hypot(world.x - x, world.y - y) }
}

// ---------- 派生 / 呈现 ----------

export type SandstormLevel = 'clear' | 'breeze' | 'storm'

/** 风险分档阈值。0.35 起算扬沙、0.7 起算沙暴 —— demo 自创的可读分界。 */
export function sandstormLevel(risk: number): SandstormLevel {
  if (!Number.isFinite(risk) && risk !== Infinity) return 'clear'
  if (risk < 0.35) return 'clear'
  if (risk < 0.7) return 'breeze'
  return 'storm'
}

const STORM_TEXT: Record<SandstormLevel, string> = {
  clear: '晴沙', breeze: '扬沙', storm: '沙暴',
}

export function sandstormText(level: SandstormLevel): string {
  if (typeof level !== 'string') return STORM_TEXT.clear
  return Object.prototype.hasOwnProperty.call(STORM_TEXT, level)
    ? STORM_TEXT[level] : STORM_TEXT.clear
}

/** 绿洲一行：名字 + 供水量，供驿站 / 图志列表复用。 */
export function oasisText(o: Oasis): string {
  return `${o.name}（水 ${o.water}）`
}

/** 跋涉提示：代价按整步读，补给按格读；任一坏值给兜底，不画出 NaN。 */
export function desertTravelText(cost: number, supply: number): string {
  if (!Number.isFinite(cost) || !Number.isFinite(supply)) return '无法估算跋涉'
  return `跋涉 ${Math.round(cost)} 步，需水 ${supply}`
}

/** 沙暴图例三行：档位 + 色值 + 文案，色值 demo 自创，与地面色系一致。 */
export function desertLegendRows(): Array<{
  level: SandstormLevel; fill: number; label: string
}> {
  const colors: Record<SandstormLevel, number> = {
    clear: 0xe8d8a0, breeze: 0xc9a24b, storm: 0x8a4f2a,
  }
  return (['clear', 'breeze', 'storm'] as const).map((level) => ({
    level, fill: colors[level], label: sandstormText(level),
  }))
}

/** 北漠图志摘要：一行列尽绿洲，纯派生，改 OASES 一处即改文。 */
export function desertSummaryText(): string {
  return `北漠图志：${OASES.length} 座绿洲（${OASES.map((o) => o.name).join('、')}）；沙暴分晴沙/扬沙/沙暴三档。`
}

// ---------- 不变量审计 ----------

export interface DesertAudit {
  ok: boolean
  samples: number
  mismatch: string[]
}

/** 固定种子 LCG：审计可复现，调用顺序不影响结果。 */
function auditRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 沙漠模块的一致性抽查：静态表（绿洲 id 唯一、坐标在图内、供水为正）每次都查；
 * 随机样本检查高度有界、阻力 >=1、沙暴风险在 0..1、最近绿洲与暴力搜索一致、
 * 跋涉代价对称且不低于直线距离。samples 非整数/负数按 0，上限 1000。
 */
export function desertAudit(samples = 200): DesertAudit {
  const total = Number.isInteger(samples) ? Math.max(0, Math.min(1000, samples)) : 0
  const mismatch: string[] = []

  if (new Set(OASES.map((o) => o.id)).size !== OASES.length) {
    mismatch.push('oasis: duplicate id')
  }
  for (const o of OASES) {
    if (!inDesert(o.x, o.y)) mismatch.push(`oasis: ${o.id} out of domain`)
    if (!Number.isFinite(o.water) || o.water <= 0) mismatch.push(`oasis: ${o.id} water`)
  }

  const rand = auditRng(0x1a2b3c4d)
  for (let k = 0; k < total; k++) {
    const x = rand() * MAP_W
    const y = rand() * MAP_H
    const tick = rand() * 600
    const h = duneHeightAt(x, y)
    if (!Number.isFinite(h) || h < -1 || h > 1) mismatch.push(`sample ${k}: height ${h}`)
    const r = duneResistanceAt(x, y)
    if (!Number.isFinite(r) || r < 1) mismatch.push(`sample ${k}: resistance ${r}`)
    const storm = sandstormAt(x, y, tick)
    if (!Number.isFinite(storm) || storm < 0 || storm > 1) {
      mismatch.push(`sample ${k}: storm ${storm}`)
    }

    const found = nearestOasis(x, y)
    let best: Oasis | null = null
    let bestDist = Infinity
    for (const o of OASES) {
      const d = Math.hypot(o.x - x, o.y - y)
      if (d < bestDist) { best = o; bestDist = d }
    }
    if (!found || found.oasis.id !== best?.id || Math.abs(found.distance - bestDist) > 1e-9) {
      mismatch.push(`sample ${k}: nearest oasis mismatch`)
    }

    const x2 = rand() * MAP_W
    const y2 = rand() * MAP_H
    const c1 = desertTravelCost(x, y, x2, y2)
    const c2 = desertTravelCost(x2, y2, x, y)
    if (c1 !== c2) mismatch.push(`sample ${k}: asymmetric cost ${c1} != ${c2}`)
    const dist = Math.hypot(x2 - x, y2 - y)
    if (c1 < dist - 1e-9) mismatch.push(`sample ${k}: cost ${c1} < dist ${dist}`)
  }

  return { ok: mismatch.length === 0, samples: total, mismatch }
}
