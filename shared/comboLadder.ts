/**
 * 连击阶梯表（纯派生）。
 *
 * 把 shared/combo.ts 的 comboBonus 按连数展开成一张表，供技能页的连击说明。
 * 窗口与封顶的数值都在 combo.ts（demo 自创），这里只读不改。
 */
import { COMBO_MAX, comboBonus } from './combo'

/** 从 1 连到封顶连数，每连一行：「N 连 伤害 +X%」 */
export function comboLadderLines(): string[] {
  const out: string[] = []
  for (let n = 1; n <= COMBO_MAX; n++) {
    out.push(`${n} 连 伤害 +${Math.round((comboBonus(n) - 1) * 100)}%`)
  }
  return out
}
