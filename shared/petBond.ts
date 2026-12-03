/**
 * 宠物羁绊读数：当前亲密度档位，以及距下一档还差多少点。
 *
 * 档位表与上限复用 petAffection（同一份数值），这里只补「距下一档」的差距与一句文案。
 * 差距与文案为 demo 自创的呈现口径；纯函数，不进协议、不进存档。
 * 计划调用方：宠物面板亲密度读数旁的羁绊一行（尚未接线）。
 */
import { PET_AFFECTION_TIERS, affectionTierOf, clampAffection } from './petAffection'

export interface PetBondNext {
  readonly name: string
  /** 距下一档门槛还差的亲密度点数，恒为正整数 */
  readonly left: number
}

export interface PetBondSummary {
  readonly index: number
  readonly name: string
  /** 已在最高档时为 null */
  readonly next: PetBondNext | null
  readonly text: string
}

export function petBondSummary(affection: unknown): PetBondSummary {
  const v = clampAffection(affection)
  const { index, name } = affectionTierOf(v)
  const nextTier = PET_AFFECTION_TIERS[index + 1]
  if (!nextTier) {
    return { index, name, next: null, text: `已到最高档「${name}」` }
  }
  const left = nextTier.min - v
  return {
    index,
    name,
    next: { name: nextTier.name, left },
    text: `距「${nextTier.name}」还差 ${left} 点亲密度`,
  }
}
