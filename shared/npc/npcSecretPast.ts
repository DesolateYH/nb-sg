/**
 * NPC 隐秘过往 —— 每人两段旧事，信任够才肯说，纯数据。
 *
 * ⚠ 旧事与门槛 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface SecretPast {
  text: string
  minTrust: number
}

export const SECRETS: Record<string, SecretPast[]> = {
  huolang: [
    { text: '那杆秤其实是他哥留下的，他一直没说。', minTrust: 10 },
    { text: '他年轻时替人背过一趟货，差点没回来。', minTrust: 30 },
  ],
  tiejiang: [
    { text: '炉底压着他哥留下的一块铁，从没打出去。', minTrust: 15 },
    { text: '那次塌方，他其实是自己先跑出来的。', minTrust: 40 },
  ],
  xuanshangpai: [
    { text: '他认得的字有一半是偷偷学的。', minTrust: 8 },
    { text: '碑林那块「守」字碑，是他年轻时刻的。', minTrust: 35 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (s: SecretPast): SecretPast => ({ ...s })

/** 某人的隐秘（副本），未知给空数组 */
export function secretOf(id: unknown): SecretPast[] {
  if (!isNpc(id) || !SECRETS[id]) return []
  return SECRETS[id].map(copy)
}

/** 第 n 段隐秘（副本），坏索引给 null */
export function secretAt(id: unknown, index: number): SecretPast | null {
  if (!isNpc(id) || !Number.isSafeInteger(index) || index < 0) return null
  const list = SECRETS[id]
  return index < list.length ? copy(list[index]) : null
}

/** 信任够时已说出的隐秘文字 */
export function revealedSecrets(id: unknown, trust: number): string[] {
  if (!isNpc(id) || !Number.isFinite(trust) || trust < 0 || !Number.isInteger(trust)) return []
  return secretOf(id).filter((s) => s.minTrust <= trust).map((s) => s.text)
}

/** 隐秘条数 */
export function secretCount(id: unknown): number {
  return secretOf(id).length
}

/** 一行可读，未知给空串 */
export function secretLine(id: unknown, trust: number): string {
  const lines = revealedSecrets(id, trust)
  return lines.length ? lines.join(' ') : ''
}
