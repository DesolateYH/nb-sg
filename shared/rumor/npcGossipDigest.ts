/**
 * 八卦摘要 —— 关于每个 NPC 的一句坊间传闻，纯数据。
 *
 * ⚠ 摘要与可信度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Digest {
  text: string
  reliability: number
}

export const DIGEST: Record<string, Digest> = {
  huolang: { text: '都说他秤准，其实年轻时也算错过一回。', reliability: 60 },
  tiejiang: { text: '传说他的炉子夜里也不熄。', reliability: 80 },
  xuanshangpai: { text: '街坊说碑上的字他只认得一半。', reliability: 45 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Digest | null => {
  if (!isNpc(id) || !DIGEST[id]) return null
  return { ...DIGEST[id] }
}

/** 摘要（副本），未知给 null */
export function digestOf(id: unknown): Digest | null {
  return find(id)
}

/** 全部有摘要的 NPC id */
export function digestIds(): string[] {
  return NPC_PROFILES.map((p) => p.id).filter(isNpc)
}

/** 摘要条数（有则 1） */
export function digestCount(id: unknown): number {
  return find(id) ? 1 : 0
}

/** 是否某人的摘要 */
export function isDigest(id: unknown, text: unknown): boolean {
  const d = find(id)
  return !!d && typeof text === 'string' && d.text === text
}

/** 一行可读，未知给空串 */
export function digestLine(id: unknown): string {
  const d = find(id)
  return d ? `${d.text}（可信 ${d.reliability}）` : ''
}
