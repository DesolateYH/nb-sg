/**
 * 技能页协同面板的文案行（纯派生）。
 *
 * 协同本身由 shared/skillSynergy.ts 给出；这里只决定面板显示什么：
 * 有可用协同就逐条列出，没有就给一句引导，避免面板留白让玩家以为功能坏了。
 */
import { synergyHint, synergyUnlockedOf } from './skillSynergy'
import type { ClassId } from './types'

export const SYNERGY_EMPTY_LINE = '尚无可用的招式协同，学会更多招式后再看'

/** 某职业、某等级下技能页协同面板的每一行文字 */
export function synergyPanelLines(cls: ClassId, level: number): string[] {
  const list = synergyUnlockedOf(cls, level)
  if (list.length === 0) return [SYNERGY_EMPTY_LINE]
  return list.map(synergyHint)
}
