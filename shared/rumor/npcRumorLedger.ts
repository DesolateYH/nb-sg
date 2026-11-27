/**
 * 传闻总账 —— 每个 NPC 手里关于别人的消息权重，纯数据。
 *
 * ⚠ 权重 demo 自创。不进协议存档。
 */
export const RELATIONS: Record<string, [string, number][]> = {
  huolang: [['tiejiang', 3], ['xuanshangpai', 2]],
  tiejiang: [['huolang', 2], ['xuanshangpai', 4]],
  xuanshangpai: [['huolang', 5], ['tiejiang', 1]],
}

const KNOWN = new Set<string>(Object.keys(RELATIONS))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (e: [string, number]): [string, number] => [e[0], e[1]]

/** 总账条目（深副本），未知给空 */
export function ledgerOf(id: unknown): [string, number][] {
  if (!isNpc(id) || !RELATIONS[id]) return []
  return RELATIONS[id].filter((e) => isNpc(e[0])).map(copy)
}

/** 消息权重之和 */
export function ledgerScore(id: unknown): number {
  return ledgerOf(id).reduce((sum, e) => sum + e[1], 0)
}

/** 有账目的 NPC id */
export function ledgerIds(): string[] {
  return Object.keys(RELATIONS).filter(isNpc)
}

/** 是否记着某人的传闻 */
export function isInLedger(id: unknown, other: unknown): boolean {
  if (typeof other !== 'string') return false
  return ledgerOf(id).some((e) => e[0] === other)
}

/** 一行可读，未知给空串 */
export function ledgerLine(id: unknown): string {
  if (!isNpc(id)) return ''
  return `${id}：传闻权重 ${ledgerScore(id)}`
}
