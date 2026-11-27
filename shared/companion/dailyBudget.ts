/**
 * 每日收益估算：按当前等级段怪物平均经验 × 击杀数。
 * ⚠ 击杀数是玩家自填的估值，产出是参考数不是承诺。
 */
import { MOBS } from '../mobs'

export interface DailyBudget { exp: number; wuzhu: number }

export function dailyBudget(level: unknown, kills: unknown): DailyBudget {
  if (typeof level !== 'number' || !Number.isFinite(level)) return { exp: 0, wuzhu: 0 }
  if (typeof kills !== 'number' || !Number.isFinite(kills) || kills <= 0) return { exp: 0, wuzhu: 0 }
  const lv = Math.max(1, Math.floor(level))
  let sum = 0, n = 0
  for (const m of Object.values(MOBS)) if (m.level <= lv) { sum += m.exp; n++ }
  const avg = n > 0 ? sum / n : 0
  const exp = Math.round(avg * Math.min(1000, Math.floor(kills)))
  return { exp: Number.isSafeInteger(exp) ? exp : 0, wuzhu: Math.floor(exp / 10) }
}

export function dailyBudgetText(level: unknown, kills: unknown): string {
  const b = dailyBudget(level, kills)
  return `约 ${b.exp} 经验 · ${b.wuzhu} 五铢`
}
