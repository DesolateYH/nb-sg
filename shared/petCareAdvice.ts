/**
 * 宠物照料建议：把心情翻译成玩家下一步该做什么。
 *
 * 心情直接复用 petMoodOf（同一套判定口径），这里只追加一个动作与一句提示。
 * **文案与「陪它出战」这类建议全部是 demo 自创**——官方没有宠物照料机制。
 * 纯函数，不进协议、不进存档。
 * 计划调用方：宠物面板心情行下方的「照料提示」（尚未接线）。
 */
import { petMoodOf } from './petMood'
import type { PetMood } from './petMood'

export type PetCareAction = 'feed' | 'play' | 'none'

export interface PetCareAdvice {
  readonly mood: PetMood
  readonly action: PetCareAction
  readonly text: string
}

export function petCareAdvice(hunger: unknown, affection: unknown): PetCareAdvice {
  const mood = petMoodOf(hunger, affection)
  switch (mood) {
    case 'hungry':
      return { mood, action: 'feed', text: '先喂它吃点东西' }
    case 'sad':
      return { mood, action: 'play', text: '多带它出战，陪它玩玩' }
    case 'calm':
      return { mood, action: 'play', text: '多带它出战，关系会更近' }
    default:
      return { mood, action: 'none', text: '它很开心，继续保持' }
  }
}
