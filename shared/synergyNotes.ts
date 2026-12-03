/**
 * 单招的协同提示（纯派生）。
 *
 * 招式详情里只想看「这一招跟哪些已学招式有协同」，不要整张面板。
 * 这里从 shared/skillSynergy.ts 的已学协同里，筛出前招或后招是该招的那几条。
 * 输出顺序与 synergyUnlockedOf 一致。
 */
import { synergyHint, synergyUnlockedOf } from './skillSynergy'
import type { ClassId } from './types'

/** 某招在某等级下参与的协同提示，前招或后招是它的都算。没有则返回空数组 */
export function synergyNotesFor(cls: ClassId, level: number, moveName: string): string[] {
  return synergyUnlockedOf(cls, level)
    .filter((s) => s.from === moveName || s.to === moveName)
    .map(synergyHint)
}
