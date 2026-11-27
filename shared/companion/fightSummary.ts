/**
 * 一段战斗的汇总：击杀、伤害、经验三项各自按安全整数累加。
 */
export interface FightSummary { kills: number; damage: number; exp: number }
const ZERO: FightSummary = { kills: 0, damage: 0, exp: 0 }

export function fightSummary(events: unknown): FightSummary {
  if (!Array.isArray(events)) return { ...ZERO }
  let kills = 0, damage = 0, exp = 0
  for (const e of events) {
    if (!e || typeof e !== 'object') continue
    const o = e as Record<string, unknown>
    for (const key of ['kills', 'damage', 'exp'] as const) {
      const v = o[key]
      if (Number.isSafeInteger(v) && (v as number) > 0) {
        if (key === 'kills') kills += v as number
        else if (key === 'damage') damage += v as number
        else exp += v as number
      }
    }
  }
  if (![kills, damage, exp].every(Number.isSafeInteger)) return { ...ZERO }
  return { kills, damage, exp }
}

export function fightSummaryText(events: unknown): string {
  const s = fightSummary(events)
  return `击杀 ${s.kills} · 伤害 ${s.damage} · 经验 ${s.exp}`
}
