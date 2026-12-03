/**
 * 帮会招募文案（纯派生，给招募栏与帮会列表用）。
 *
 * 由帮会等级查得人数上限（memberCapacity），再和当前人数拼一句：有空位写剩余名额，
 * 满员写「名额已满」。等级或人数非法给空串，调用方就不显示这一栏。
 * 不进协议、不进存档。文案措辞是 demo 自创。
 */
import { memberCapacity } from './guildGrowth'

export function recruitBlurb(level: number, memberCount: number): string {
  const cap = memberCapacity(level)
  if (cap <= 0) return ''
  if (!Number.isSafeInteger(memberCount) || memberCount < 0) return ''
  if (memberCount >= cap) return `名额已满（${memberCount}/${cap}）`
  return `尚有 ${cap - memberCount} 个名额（${memberCount}/${cap}）`
}
