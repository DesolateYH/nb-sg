/**
 * 连击读数文案（纯派生）。
 *
 * 连击的规则与数值都在 shared/combo.ts（窗口 3 秒、封顶 5 连、每连 +5%，
 * demo 自创）。这里只把当前状态拼成玩家一眼能读懂的一行字，供 HUD 连击条
 * 与技能页使用。
 */
import { COMBO_BONUS_PER_HIT, COMBO_MAX, COMBO_WINDOW_S, comboBonus, type ComboState } from './combo'

const pct = (mul: number): number => Math.round((mul - 1) * 100)

/** 当前连击状态的一行读数。未起手、连击已断、连击中三种输出 */
export function comboStatusLine(state: ComboState, now: number): string {
  if (!state || !(state.count > 0)) return '未起手'
  const t = Number.isFinite(now) ? now : 0
  const left = COMBO_WINDOW_S - (t - state.lastAt)
  if (!Number.isFinite(left) || left < 0) return '连击已断'
  const count = Math.min(COMBO_MAX, Math.floor(state.count))
  return `连击 ${count}，伤害 +${pct(comboBonus(count))}%，窗口剩 ${left.toFixed(1)} 秒`
}

/** 下一连的目标说明：换招再接一下能拿到的加成；满连击后不再提示 */
export function nextComboGoal(count: number): string {
  const n = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
  if (n >= COMBO_MAX) return '已满连击'
  if (n === 0) return `换招起手，第 2 连起每连 +${Math.round(COMBO_BONUS_PER_HIT * 100)}%`
  const next = n + 1
  return `再连 1 招达到 ${next} 连，伤害 +${pct(comboBonus(next))}%`
}
