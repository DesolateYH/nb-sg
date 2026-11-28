/**
 * NPC 爱好 —— 由身份档案的性格派生平日喜好，纯数据。
 *
 * ⚠ 爱好词条 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export const HOBBIES: Record<string, readonly string[]> = {
  '精明爽朗': ['打算盘', '和人搭话', '清点存货'],
  '沉稳寡言': ['磨刀', '看矿脉', '听炉火'],
  '絮叨热心': ['念告示', '抄碑字', '替人传话'],
}

const find = (id: unknown) =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

/** 某性格对应的爱好（副本），未知给空数组 */
export function hobbyByTemperament(temp: unknown): string[] {
  if (typeof temp !== 'string' || !Object.prototype.hasOwnProperty.call(HOBBIES, temp)) return []
  return HOBBIES[temp].slice()
}

/** NPC 的爱好（副本），未知给空数组 */
export function hobbyOf(id: unknown): string[] {
  const p = find(id)
  return p ? hobbyByTemperament(p.temperament) : []
}

/** 爱好数量 */
export function hobbyCount(id: unknown): number {
  return hobbyOf(id).length
}

/** 是否某人的爱好 */
export function isHobby(id: unknown, hobby: unknown): boolean {
  if (typeof hobby !== 'string') return false
  return hobbyOf(id).includes(hobby)
}

/** 一行可读，未知给空串 */
export function hobbyLine(id: unknown): string {
  const list = hobbyOf(id)
  return list.length ? `平日爱：${list.join('、')}` : ''
}
