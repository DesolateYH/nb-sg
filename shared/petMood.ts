/**
 * 宠物心情：由饱腹与亲密度现算一个心情，再给一句文案。
 *
 * **阈值与文案全部是 demo 自创**——官方资料没有宠物心情机制。
 * 心情不存档：饱腹与亲密度是已知输入，两端各算同值。
 * 复用 petFeed 的饱腹上限与 petAffection 的夹值 / 档位，不另立一份口径。
 * 计划调用方：宠物面板头部的心情一行（尚未接线）。
 */
import { PET_HUNGER_MAX } from './petFeed'
import { clampAffection } from './petAffection'

/** 饱腹不超过此值即判为饿。demo 自创 */
export const PET_HUNGRY_AT = 20

export type PetMood = 'hungry' | 'happy' | 'calm' | 'sad'

/** 亲近（300）以上且吃饱才开心。demo 自创 */
const HAPPY_AFFECTION = 300
/** 相熟（100）以下怕生。demo 自创 */
const SHY_AFFECTION = 100

const LINES: Readonly<Record<PetMood, string>> = Object.freeze({
  hungry: '肚子咕咕叫，想吃点东西。',
  happy: '蹭蹭你的手，心情很好。',
  calm: '安静地待在你身边。',
  sad: '有点怕生，多陪它玩玩吧。',
})

/**
 * 心情判定，优先级：饿 > 开心 > 怕生 > 平静。
 * 饱腹非有限按空腹；饱腹夹在 [0, PET_HUNGER_MAX]。
 */
export function petMoodOf(hunger: unknown, affection: unknown): PetMood {
  const h = typeof hunger === 'number' && Number.isFinite(hunger)
    ? Math.max(0, Math.min(PET_HUNGER_MAX, hunger))
    : 0
  const a = clampAffection(affection)
  if (h <= PET_HUNGRY_AT) return 'hungry'
  if (a >= HAPPY_AFFECTION) return 'happy'
  if (a < SHY_AFFECTION) return 'sad'
  return 'calm'
}

/** 心情对应的一句文案。未知心情（含原型链键）返回空串，不把函数源码漏到界面上 */
export function petMoodLine(mood: unknown): string {
  return typeof mood === 'string' && Object.prototype.hasOwnProperty.call(LINES, mood)
    ? LINES[mood as PetMood]
    : ''
}
