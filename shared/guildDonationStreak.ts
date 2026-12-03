/**
 * 连续捐献（纯派生，全新帮会玩法）。
 *
 * 输入是捐过款的日序号列表与今天的日序号，从今天往回数「连续有捐」的天数。
 * 今天没捐则为 0（昨天捐过不算接上）。不进协议、不进存档。
 * ⚠ 称号分档（3 / 7 / 30 日）与称号文案是 demo 自创。
 */

/** 连捐 n 天的称号。⚠ demo 自创 */
export const TITLE_TIERS: { min: number; title: string }[] = [
  { min: 30, title: '恒心之人' },
  { min: 7, title: '一周不辍' },
  { min: 3, title: '连捐三日' },
]

/** 从今天往回数连续捐献的天数。列表非数组、今天非法给 0；重复与非整数日忽略 */
export function donationStreak(donatedDays: unknown, today: number): number {
  if (!Array.isArray(donatedDays) || !Number.isSafeInteger(today)) return 0
  const seen = new Set<number>()
  for (const d of donatedDays) {
    if (Number.isSafeInteger(d)) seen.add(d)
  }
  let n = 0
  while (seen.has(today - n)) n++
  return n
}

/** 连捐天数对应的称号；不足 3 天、负数或非有限值给空串 */
export function streakTitle(streak: number): string {
  if (!Number.isFinite(streak) || streak < 0) return ''
  for (const t of TITLE_TIERS) {
    if (streak >= t.min) return t.title
  }
  return ''
}
