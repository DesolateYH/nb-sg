/**
 * 连击收益：连击加成倍率与加成后的一次伤害。复用 comboBonus。
 */
import { comboBonus } from '../combo'

export function comboAdvice(count: unknown, damage: unknown): { bonus: number; total: number } {
  const bonus = comboBonus(count as number)
  const d = typeof damage === 'number' && Number.isFinite(damage) && damage > 0 ? damage : 0
  const total = bonus * d
  return { bonus, total: Number.isFinite(total) ? Math.round(total * 100) / 100 : 0 }
}

export function comboAdviceText(count: unknown): string {
  return `${Math.max(0, Math.floor(count as number) || 0)} 连 · ${comboBonus(count as number).toFixed(2)} 倍`
}
