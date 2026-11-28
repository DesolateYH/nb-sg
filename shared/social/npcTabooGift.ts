/**
 * NPC 禁忌礼物 —— 送了会翻脸的东西，纯数据。
 *
 * ⚠ 物品 id demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const TABOOS: Record<string, string[]> = {
  huolang: ['xiaoducang', 'mj_zhenyuanruti'],
  tiejiang: ['zhusun', 'huichengfu'],
  xuanshangpai: ['chitiekuang', 'jinchuangyao'],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const rows = (id: unknown): string[] => isNpc(id) && TABOOS[id] ? TABOOS[id] : []

/** 禁忌礼物（副本），未知给空 */
export function tabooOf(id: unknown): string[] {
  return rows(id).slice()
}

/** 一行可读，未知给空串 */
export function tabooLine(id: unknown): string {
  const items = rows(id)
  return items.length ? `忌送：${items.join('、')}` : ''
}

/** 是否禁忌礼物 */
export function isTabooGift(id: unknown, item: unknown): boolean {
  if (typeof item !== 'string') return false
  return rows(id).includes(item)
}

/** 禁忌数 */
export function tabooCount(id: unknown): number {
  return rows(id).length
}

/** 全部 NPC id */
export function tabooIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
