/**
 * 近七日捐献格（纯派生，捐献页的小方格日历）。
 *
 * 固定七格，从最早一天排到今天，捐过的那格为 true。同一天多次捐献只占一格；
 * 非整数日序号忽略。捐献记录非数组时全为 false；今天非法给空数组。
 * 不进协议、不进存档。⚠ 七格是 demo 自创。
 */

/** 格子数（含今天）。⚠ demo 自创 */
export const GRID_DAYS = 7

export function donationGrid(donatedDays: unknown, today: number): boolean[] {
  if (!Number.isSafeInteger(today)) return []
  const donated = new Set<number>()
  if (Array.isArray(donatedDays)) {
    for (const d of donatedDays) {
      if (Number.isSafeInteger(d)) donated.add(d)
    }
  }
  const out: boolean[] = []
  for (let i = GRID_DAYS - 1; i >= 0; i--) out.push(donated.has(today - i))
  return out
}
