/**
 * 战斗日志行：把 {name, damage} 序列翻成可读伤害行，坏条目跳过。
 */
export function combatLogGuide(rows: unknown): string[] {
  if (!Array.isArray(rows)) return []
  const out: string[] = []
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue
    const o = r as Record<string, unknown>
    if (typeof o.name !== 'string') continue
    if (typeof o.damage !== 'number' || !Number.isFinite(o.damage) || o.damage <= 0) continue
    out.push(`${o.name} -${o.damage}`)
  }
  return out
}
