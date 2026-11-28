/**
 * NPC 招牌姿势 —— 一望即知的习惯动作，纯数据。
 *
 * ⚠ 文案与张扬度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Pose {
  text: string
  flair: number
}

export const POSES: Record<string, Pose> = {
  huolang: { text: '一手叉腰，一手扶秤', flair: 3 },
  tiejiang: { text: '举锤过头，眯眼瞄准', flair: 6 },
  xuanshangpai: { text: '背手踱步，念告示', flair: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pose | null => {
  if (!isNpc(id) || !POSES[id]) return null
  return { ...POSES[id] }
}

/** 招牌姿势（副本），未知给 null */
export function poseOf(id: unknown): Pose | null {
  return find(id)
}

/** 姿势文字，未知给空串 */
export function poseLine(id: unknown): string {
  const p = find(id)
  return p ? p.text : ''
}

/** 张扬度，未知给 0 */
export function poseFlair(id: unknown): number {
  const p = find(id)
  return p ? p.flair : 0
}

/** 是否张扬（>=5） */
export function isFlamboyant(id: unknown): boolean {
  return poseFlair(id) >= 5
}

/** 全部 NPC id */
export function poseIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
