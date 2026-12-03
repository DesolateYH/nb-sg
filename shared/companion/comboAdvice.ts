/**
 * 连击收益：连击加成倍率与加成后的一次伤害。复用 comboBonus。
 */
import { comboBonus } from '../combo'

export function comboAdvice(count: unknown, damage: unknown): { bonus: number; total: number } {
  const bonus = comboBonus(count as number)
  const d = typeof damage === 'number' && Number.isFinite(damage) && damage > 0 ? damage : 0
  const total = bonus * d
  if (!Number.isFinite(total)) return { bonus, total: 0 }
  // total*100 会在接近 MAX_VALUE 的有限伤害上溢出；保留未舍入的有限值，
  // 不让 Infinity 漏进结果（与 shared/combo 的 comboDamage 同口径）。
  const rounded = Math.round(total * 100) / 100
  return { bonus, total: Number.isFinite(rounded) ? rounded : total }
}

export function comboAdviceText(count: unknown): string {
  // 非有限的 number 连数与 comboBonus 同口径按 0 显示，不印出 Infinity；其它输入原样
  const shown = typeof count === 'number' && !Number.isFinite(count)
    ? 0
    : Math.max(0, Math.floor(count as number) || 0)
  return `${shown} 连 · ${comboBonus(count as number).toFixed(2)} 倍`
}
