/**
 * NPC 敌人列表 —— 谁跟谁不对付，纯数据。
 *
 * ⚠ 敌对关系 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

export const ENEMIES: Record<string, string[]> = {
  huolang: ['xuanshangpai'],
  tiejiang: ['xuanshangpai'],
  xuanshangpai: ['huolang'],
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 敌人 id 列表（副本），未知给空 */
export function enemiesOf(id: unknown): string[] {
  if (!isNpc(id) || !ENEMIES[id]) return []
  return ENEMIES[id].filter((e) => e !== id && KNOWN.has(e)).slice()
}

/** 敌人数 */
export function enemyCount(id: unknown): number {
  return enemiesOf(id).length
}

/** 是否敌人（单向） */
export function isEnemy(id: unknown, other: unknown): boolean {
  if (typeof other !== 'string') return false
  return enemiesOf(id).includes(other)
}

/** 敌人 id（同 enemiesOf） */
export function enemyTargets(id: unknown): string[] {
  return enemiesOf(id)
}

/** 一行可读，未知给空串 */
export function enemyLine(id: unknown): string {
  const list = enemiesOf(id)
  return list.length ? `${id}的对头：${list.join('、')}` : ''
}
