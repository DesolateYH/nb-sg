/**
 * 目标优先级：按「经验 + 等级权重 ÷ 距离惩罚」给候选怪打分。
 * 纯派生；⚠ 打分口径 demo 自创。
 */
export interface TargetRow { id: string; score: number }

export function targetPriority(mobs: unknown, x: unknown, y: unknown): TargetRow[] {
  if (!Array.isArray(mobs)) return []
  const px = typeof x === 'number' && Number.isFinite(x) ? x : 4800
  const py = typeof y === 'number' && Number.isFinite(y) ? y : 4800
  const rows: TargetRow[] = []
  for (const m of mobs) {
    if (!m || typeof m !== 'object') continue
    const o = m as Record<string, unknown>
    if (typeof o.id !== 'string') continue
    if (!Number.isFinite(o.x as number) || !Number.isFinite(o.y as number)) continue
    if (!Number.isSafeInteger(o.level) || !Number.isFinite(o.exp as number)) continue
    const dist = Math.hypot((o.x as number) - px, (o.y as number) - py)
    const score = ((o.exp as number) + (o.level as number) * 10) / (1 + dist / 1000)
    if (Number.isFinite(score) && score > 0) rows.push({ id: o.id, score: Math.round(score * 100) / 100 })
  }
  rows.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
  return rows.slice(0, 50)
}
