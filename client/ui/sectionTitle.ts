/**
 * 菜单分区标题后面的计数：**纯函数**，不进协议。文案 demo 自创。
 *
 * 人物页「装备」「当前状态」、货郎「他卖」「他收」原来只有一个名字，
 * 玩家得往下数几行才知道有几项。标题上直接写出数量，扫一眼就够。
 * 计数不是安全整数（NaN、小数、负数）时只留名字，不把坏读数印进标题。
 */
export function sectionTitle(name: string, count: number, total?: number): string {
  if (!Number.isSafeInteger(count) || count < 0) return name
  if (total === undefined) return `${name} · ${count} 项`
  if (!Number.isSafeInteger(total) || total < count) return name
  return `${name} · ${count}/${total}`
}
