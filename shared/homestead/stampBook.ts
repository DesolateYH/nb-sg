/**
 * 访客印章册（纯派生，家园拜访的收集玩法）。
 *
 * 按拜访过的不同主人计数（同一主人只盖一枚），给出当前档位称号与距下一档还差几家。
 * 只读传入的主人 id 列表，不进协议、不进存档；存档侧拜访记录已有，这里只做派生。
 * ⚠ 档位门槛与称号是 demo 自创。
 */

export interface StampTier {
  min: number
  title: string
}

/** 印章档位，门槛严格递增，第一档从 0 起。⚠ demo 自创 */
export const VISIT_STAMP_TIERS: StampTier[] = [
  { min: 0, title: '空册' },
  { min: 1, title: '初访' },
  { min: 3, title: '常客' },
  { min: 6, title: '踏遍邻里' },
]

export interface StampBook {
  count: number
  title: string
  nextTitle: string | null
  toNext: number | null
}

/** 拜访过的主人 id 列表 → 印章册。非数组当空册；空串与非字符串 id 不计数 */
export function stampBook(hostIds: unknown): StampBook {
  const distinct = new Set<string>()
  if (Array.isArray(hostIds)) {
    for (const id of hostIds) {
      if (typeof id === 'string' && id.length > 0) distinct.add(id)
    }
  }
  const count = distinct.size
  let idx = 0
  for (let i = 0; i < VISIT_STAMP_TIERS.length; i++) {
    if (count >= VISIT_STAMP_TIERS[i].min) idx = i
  }
  const next = VISIT_STAMP_TIERS[idx + 1] ?? null
  return {
    count,
    title: VISIT_STAMP_TIERS[idx].title,
    nextTitle: next ? next.title : null,
    toNext: next ? next.min - count : null,
  }
}
