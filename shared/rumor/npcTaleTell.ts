/**
 * 说书人 —— 哪个故事归谁讲，纯数据。
 *
 * ⚠ 分配关系 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))

export const TELLERS: Record<string, string> = {
  'oldroad': 'tiejiang',
  '残玉': 'huolang',
  '守字碑': 'xuanshangpai',
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(TELLERS, v) && IDS.has(TELLERS[v])

/** 故事的说书人，未知给空串 */
export function tellerOf(tale: unknown): string {
  return has(tale) ? TELLERS[tale] : ''
}

/** 某 NPC 讲的故事 id */
export function talesBy(npc: unknown): string[] {
  if (typeof npc !== 'string') return []
  return Object.keys(TELLERS).filter((t) => has(t) && TELLERS[t] === npc)
}

/** 全部说书人（去重） */
export function taleTellers(): string[] {
  return [...new Set(Object.values(TELLERS).filter((n) => IDS.has(n)))]
}

/** 是否说书人 */
export function isTeller(npc: unknown): boolean {
  return typeof npc === 'string' && taleTellers().includes(npc)
}

/** 一行可读，未知给空串 */
export function tellerLine(tale: unknown): string {
  const teller = tellerOf(tale)
  return teller ? `${tale}——${teller}说的` : ''
}
