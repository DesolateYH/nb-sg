/**
 * NPC 引荐信 —— 一人替你把话带到另一人那里，纯数据。
 *
 * ⚠ 引荐关系与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Intro {
  from: string
  to: string
  text: string
}

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

export const INTROS: readonly Intro[] = [
  { from: 'huolang', to: 'tiejiang', text: '铁匠的手艺，你去找他准没错。' },
  { from: 'tiejiang', to: 'xuanshangpai', text: '告示上的事，问板上老人。' },
  { from: 'xuanshangpai', to: 'huolang', text: '要认路，货郎比你清楚。' },
].filter((e) => KNOWN.has(e.from) && KNOWN.has(e.to) && e.from !== e.to)

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (from: unknown, to: unknown): Intro | null => {
  if (!isNpc(from) || !isNpc(to) || from === to) return null
  const e = INTROS.find((row) => row.from === from && row.to === to)
  return e ? { ...e } : null
}

/** 引荐条目（副本），未知给 null */
export function introOf(from: unknown, to: unknown): Intro | null {
  return find(from, to)
}

/** 引荐内容，未知给空串 */
export function introText(from: unknown, to: unknown): string {
  const e = find(from, to)
  return e ? e.text : ''
}

/** 引荐对（副本） */
export function introPairs(): [string, string][] {
  return INTROS.map((e) => [e.from, e.to])
}

/** 某人能引荐到的 NPC id，未知给空 */
export function introTargets(from: unknown): string[] {
  if (!isNpc(from)) return []
  return INTROS.filter((e) => e.from === from).map((e) => e.to)
}

/** 一行可读，未知给空串 */
export function introLine(from: unknown, to: unknown): string {
  const e = find(from, to)
  return e ? `${from}：${e.text}` : ''
}
