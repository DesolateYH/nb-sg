/**
 * 对话后果 —— 一个抉择带来的好感变化与说明，纯数据。
 *
 * 当前好感外部传入；不进协议存档。后果条目 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Consequence {
  id: string
  favor: number
  text: string
}

export interface DialogState {
  favor: number
  talks: number
}

export const CONSEQUENCES: Record<string, Consequence[]> = {
  huolang: [
    { id: 'buy', favor: 1, text: '货郎多看了你一眼。' },
    { id: 'debts', favor: -2, text: '提赊账让他拉长了脸。' },
  ],
  tiejiang: [
    { id: 'forge', favor: 2, text: '铁匠把你的活排在头一个。' },
    { id: 'badsteel', favor: -3, text: '说他铁软，炉火都旺了几分。' },
  ],
  xuanshangpai: [
    { id: 'read', favor: 1, text: '他记住了你的名字。' },
    { id: 'ghost', favor: -1, text: '白天提碑林的事，他直摆手。' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, cid: unknown): Consequence | null => {
  if (!isNpc(id) || typeof cid !== 'string') return null
  const hit = CONSEQUENCES[id].find((c) => c.id === cid)
  return hit ? { ...hit } : null
}

/** 后果定义（副本），未知给 null */
export function consequenceOf(id: unknown, cid: unknown): Consequence | null {
  return find(id, cid)
}

/** 好感变化叠加到当前值，坏当前值按 0 处理 */
export function consequenceEffect(id: unknown, cid: unknown, current: number): number {
  const c = find(id, cid)
  if (!c) return 0
  const base = Number.isFinite(current) && Number.isInteger(current) ? current : 0
  return base + c.favor
}

/** 后果说明，未知给空串 */
export function consequenceText(id: unknown, cid: unknown): string {
  const c = find(id, cid)
  return c ? c.text : ''
}

/** 应用后果，返回新状态不改入参；未知原样返回副本 */
export function applyConsequence(id: unknown, cid: unknown, state: DialogState): DialogState {
  if (!find(id, cid) || !state || typeof state !== 'object') return { ...state }
  return {
    favor: consequenceEffect(id, cid, state.favor),
    talks: Number.isFinite(state.talks) && state.talks >= 0 && Number.isInteger(state.talks)
      ? state.talks : 0,
  }
}
