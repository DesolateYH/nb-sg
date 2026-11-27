/**
 * 江湖声望阶段 —— 由外部声望值派生段位与下一档进度。
 *
 * 声望 demo 口径：每点战绩 2 点、每桩成就 20 点（均为 demo 自创）。
 * 纯数据、不进协议存档。
 */
export interface RepTier {
  id: string
  label: string
  min: number
}

export const REP_TIERS: readonly RepTier[] = [
  { id: 'unknown', label: '无名', min: 0 },
  { id: 'known', label: '初露', min: 50 },
  { id: 'famous', label: '成名', min: 150 },
  { id: 'hero', label: '侠士', min: 400 },
  { id: 'master', label: '宗师', min: 1000 },
] as const

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 战绩与成就数现算声望 */
export function repOf(kills: number, achievements: number): number {
  return clean(kills) * 2 + clean(achievements) * 20
}

/** 声望落在哪档；坏输入退到首档 */
export function tierOf(rep: number): string {
  const r = clean(rep)
  let tier = REP_TIERS[0]
  for (const t of REP_TIERS) if (r >= t.min) tier = t
  return tier.id
}

/** 下一档定义，已到顶给 null */
export function nextTier(rep: number): RepTier | null {
  const cur = tierOf(rep)
  const idx = REP_TIERS.findIndex((t) => t.id === cur)
  return idx >= 0 && idx + 1 < REP_TIERS.length ? REP_TIERS[idx + 1] : null
}

/** 下一档还差多少声望，已到顶给 null */
export function repProgress(rep: number): { next: string; remain: number } | null {
  const nx = nextTier(rep)
  if (!nx) return null
  const r = clean(rep)
  return { next: nx.id, remain: Math.max(0, nx.min - r) }
}

/** 一行可读，未知走首档 */
export function repLine(rep: number): string {
  const tier = REP_TIERS.find((t) => t.id === tierOf(rep))!
  return `${tier.label}（声望 ${clean(rep)}）`
}
