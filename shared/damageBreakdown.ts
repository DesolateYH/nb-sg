/**
 * 战斗结束后的伤害构成：按来源名称合并伤害，降序排列，并给出向下取整的占比（百分比）。
 *
 * 输入口径与 companion/combatLogGuide 相同：{name, damage} 序列。名称非字符串、伤害非正安全整数的
 * 条目跳过；总伤害超出安全整数时整体返回空数组。伤害相同按名称升序，保证输出稳定。
 * 名称用 Map 收集，不走对象查表，所以 __proto__ 之类的名字也能正常统计。
 * 计划调用方：战斗结束面板的伤害构成条（尚未接线）。纯函数，不进协议、不进存档。
 */
export interface DamageShare {
  readonly name: string
  readonly damage: number
  readonly pct: number
}

function cmpName(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

export function damageBreakdown(rows: unknown): DamageShare[] {
  if (!Array.isArray(rows)) return []
  const sums = new Map<string, number>()
  let total = 0
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue
    const o = r as Record<string, unknown>
    if (typeof o.name !== 'string') continue
    if (!Number.isSafeInteger(o.damage) || (o.damage as number) <= 0) continue
    const d = o.damage as number
    sums.set(o.name, (sums.get(o.name) ?? 0) + d)
    total += d
  }
  if (!Number.isSafeInteger(total) || total === 0) return []
  const out: DamageShare[] = []
  for (const [name, damage] of sums) {
    // 先乘后除保证精确；乘积溢出安全整数时（仅超大伤害）退回浮点，占比允许差一
    const scaled = damage * 100
    const pct = Number.isSafeInteger(scaled)
      ? Math.floor(scaled / total)
      : Math.floor((damage / total) * 100)
    out.push({ name, damage, pct })
  }
  out.sort((a, b) => b.damage - a.damage || cmpName(a.name, b.name))
  return out
}
