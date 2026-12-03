/**
 * 重复搭话时的旁白轮换：接任务时的旁白是逐句念的，之后再找同一个 NPC 搭话，
 * 不再从头整段重放，而是每次只说其中一句，逐句轮换、用完回到开头。纯函数；不进协议/存档。
 *
 * 调用方（计划）：客户端在主线 NPC 旁按 E 搭话时，用本任务已搭话次数取一句显示。
 * 次数由客户端内存计，不进存档；负数、NaN、Infinity 都按第一句处理。
 */

import { storyDialogueOf } from './storyQuestView'

/** 第 talks 次搭话时该说的那一句（talks 从 0 计）。未知任务或无旁白返回空串 */
export function storyRepeatTalkLine(id: unknown, talks: number): string {
  const lines = storyDialogueOf(id)
  if (lines.length === 0) return ''
  const t = Number.isFinite(talks) && talks > 0 ? Math.floor(talks) : 0
  return lines[t % lines.length]
}
