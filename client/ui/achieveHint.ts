import { achieveNext, achieveNextText } from '../../shared/achieveGuide'
import type { AchieveInput } from '../../shared/achievement'

/**
 * 人物页成就区那行「下一条追什么」。
 *
 * 成就表已经逐条铺在人物页，但玩家最想知道的是「接下来该奔哪条」——
 * 让他自己去十几行里找进度最高的那条等于没说。这里把 shared/achieveGuide
 * 的派生结果包成一行可读文案 + 夹过的进度，供 Menu 直接画；不另存状态、
 * 不进协议，判据与成就表同源。
 */
export interface AchieveHint {
  /** 一句提示；全达成或坏输入为空串，调用方据此不画这一行 */
  text: string
  got: number
  need: number
}

export function achieveHint(v: AchieveInput | null | undefined): AchieveHint {
  const next = achieveNext(v)
  if (!next) return { text: '', got: 0, need: 0 }
  return { text: achieveNextText(v), got: next.got, need: next.need }
}
