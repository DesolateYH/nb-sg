/**
 * 闲置掉亲密度的提示：让玩家知道「为什么亲密度少了」。
 *
 * 扣减量直接取 petAffection 的 affectionDecay，不另立口径；这里只算出
 * 实际扣了多少，并在确有扣减时给一句说明。宽限天数与每日扣减来自 petAffection（demo 自创）。
 * 纯函数，不进协议、不进存档。
 * 计划调用方：宠物面板亲密度读数旁的闲置提示（尚未接线）。
 */
import { affectionDecay, clampAffection } from './petAffection'

export interface PetAffectionNotice {
  /** 闲置衰减后的亲密度 */
  readonly value: number
  /** 因闲置实际扣掉的点数，没有扣减时为 0 */
  readonly lost: number
  /** 有扣减时的说明，否则为空串 */
  readonly text: string
}

export function petAffectionNotice(affection: unknown, idleDays: unknown): PetAffectionNotice {
  const base = clampAffection(affection)
  const value = affectionDecay(base, idleDays)
  const lost = base - value
  if (lost <= 0) return { value, lost: 0, text: '' }
  const days = Math.floor(idleDays as number)
  return { value, lost, text: `已闲置 ${days} 天，亲密度减少了 ${lost}` }
}
