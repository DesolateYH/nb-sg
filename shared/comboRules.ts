/**
 * 连击规则说明（纯派生）。
 *
 * 技能页的「连击怎么算」三行说明。每个数字都从 shared/combo.ts 的常量读，
 * 改常量时说明文字自动跟着变，不会和实际规则对不上。
 */
import { COMBO_BONUS_PER_HIT, COMBO_MAX, COMBO_WINDOW_S } from './combo'

/** 连击规则的三行说明：窗口、换招、封顶 */
export function comboRuleLines(): string[] {
  return [
    `连击窗口 ${COMBO_WINDOW_S} 秒，超时从 1 连重新起手`,
    '同一招重复按不计入连击，换招才续连',
    `封顶 ${COMBO_MAX} 连，每连 +${Math.round(COMBO_BONUS_PER_HIT * 100)}%`,
  ]
}
