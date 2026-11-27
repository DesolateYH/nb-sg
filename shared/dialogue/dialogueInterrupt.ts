/**
 * 对话打断 —— 玩家在 NPC 话说到不同程度时插嘴，对方反应不同。
 *
 * 进度（0..1）外部传入；纯数据、不进协议存档。反应与代价 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface InterruptReaction {
  text: string
  mood: number
  cost: number
}

export const INTERRUPT_REACTIONS: Record<string, InterruptReaction[]> = {
  huolang: [
    { text: '等等，我还没说完。', mood: 0, cost: 0 },
    { text: '你这人怎么这么急。', mood: -1, cost: 1 },
    { text: '算了，你说吧。', mood: -1, cost: 2 },
  ],
  tiejiang: [
    { text: '先听我把话说完。', mood: 0, cost: 0 },
    { text: '锤子都停了，就为听你插嘴？', mood: -1, cost: 1 },
    { text: '不说了，你问吧。', mood: 0, cost: 2 },
  ],
  xuanshangpai: [
    { text: '哎，我这句还没念完。', mood: 0, cost: 0 },
    { text: '你这孩子，真性急。', mood: -1, cost: 1 },
    { text: '好好好，你先说。', mood: 0, cost: 2 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const at = (id: unknown, progress: number): InterruptReaction | null => {
  if (!isNpc(id)) return null
  if (!Number.isFinite(progress) || progress < 0 || progress > 1) return INTERRUPT_REACTIONS[id][0]
  const idx = Math.min(2, Math.floor(progress * 3))
  return INTERRUPT_REACTIONS[id][idx]
}

/** 打断时的反应文本，未知给空串 */
export function interruptAt(id: unknown, progress: number): string {
  const r = at(id, progress)
  return r ? r.text : ''
}

/** 打断态度 */
export function interruptMood(id: unknown, progress: number): number {
  const r = at(id, progress)
  return r ? r.mood : 0
}

/** 打断代价（好感扣除点数） */
export function interruptCost(id: unknown, progress: number): number {
  const r = at(id, progress)
  return r ? r.cost : 0
}

/** 一行可读，未知给空串 */
export function interruptLine(id: unknown, progress: number): string {
  const text = interruptAt(id, progress)
  return text ? `（打断）${text}` : ''
}
