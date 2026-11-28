/**
 * NPC 守密 —— 每人藏着一个秘密，信任够才肯说，纯数据。
 *
 * ⚠ 秘密与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Hold {
  secret: string
  leakTrust: number
}

export const HOLDS: Record<string, Hold> = {
  huolang: { secret: '那杆秤是他哥留下的。', leakTrust: 20 },
  tiejiang: { secret: '炉底压着他哥的铁，一直没打。', leakTrust: 30 },
  xuanshangpai: { secret: '「守」字碑是他年轻时刻的。', leakTrust: 25 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Hold | null => {
  if (!isNpc(id) || !HOLDS[id]) return null
  return { ...HOLDS[id] }
}

/** 守密（副本），未知给 null */
export function holdOf(id: unknown): Hold | null {
  return find(id)
}

/** 是否肯守这个密（信任够才不泄漏） */
export function isHolding(id: unknown, trust: number = 0): boolean {
  const h = find(id)
  return !!h && Number.isFinite(trust) && trust >= h.leakTrust && Number.isInteger(trust)
}

/** 守密条数（有则 1） */
export function holdCount(id: unknown): number {
  return find(id) ? 1 : 0
}

/** 全部有秘密的 NPC id */
export function holdIds(): string[] {
  return NPC_PROFILES.map((p) => p.id).filter(isNpc)
}

/** 一行可读，未知给空串 */
export function holdLine(id: unknown): string {
  const h = find(id)
  return h ? `藏着：${h.secret}` : ''
}
