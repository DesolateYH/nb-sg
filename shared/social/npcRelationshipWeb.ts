/**
 * NPC 关系网视图 —— 把所有关系汇成一张图，纯数据。
 *
 * ⚠ 关系类型与边 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

const SEED: readonly (readonly [string, string, string])[] = [
  ['huolang', 'tiejiang', '生意往来'],
  ['huolang', 'xuanshangpai', '街坊'],
  ['tiejiang', 'xuanshangpai', '旧识'],
]

export const WEB: readonly (readonly [string, string, string])[] = SEED.filter(
  (e) => KNOWN.has(e[0]) && KNOWN.has(e[1]) && e[0] !== e[1],
)

const key = (a: string, b: string): string => [a, b].sort().join('|')
const BY_KEY = new Map<string, string>(WEB.map(([a, b, kind]) => [key(a, b), kind]))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 两序同值的关系类型，无边给空串 */
export function edgeOf(a: unknown, b: unknown): string {
  if (!isNpc(a) || !isNpc(b) || a === b) return ''
  return BY_KEY.get(key(a, b)) ?? ''
}

/** 是否有边 */
export function isConnected(a: unknown, b: unknown): boolean {
  return edgeOf(a, b) !== ''
}

/** 节点 id 列表 */
export function webNodes(): string[] {
  return IDS.slice()
}

/** 某人的边数 */
export function connectionCount(id: unknown): number {
  if (!isNpc(id)) return 0
  return WEB.filter(([a, b]) => a === id || b === id).length
}

/** 一行可读，未知给空串 */
export function webSummary(id: unknown): string {
  if (!isNpc(id)) return ''
  return `${id}：${connectionCount(id)} 条关系`
}
