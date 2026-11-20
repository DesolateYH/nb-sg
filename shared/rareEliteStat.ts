import { MOBS } from './mobs'
import type { MobType } from './types'

/**
 * 稀有精英的数值加成（纯派生）。
 *
 * 稀有精英（shared/rareElite）从 tick 轮换挑一只，但那只是名号 —— 打起来
 * 和普通守关精英一样就没「稀有」的实感。这里给出血/经验的额外倍率，纯函数
 * 派生；服务端已有刷怪/掉落逻辑若想接，直接调它，不改协议也不动存档。
 *
 * ⚠ 倍率是 demo 自创：官方没有稀有精英系统，量级压在「比普通精英再值一趟」。
 */
export const RARE_ELITE_STAT = { hp: 1.5, exp: 2 } as const

function baseOf(type: MobType) {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(MOBS, type)) return null
  return MOBS[type as MobType]
}

/** 稀有精英的血上限。未知怪种退化 0 */
export function rareEliteHpOf(type: MobType): number {
  const base = baseOf(type)
  return base ? Math.round(base.maxHp * RARE_ELITE_STAT.hp) : 0
}

/** 稀有精英的经验。未知怪种退化 0 */
export function rareEliteExpOf(type: MobType): number {
  const base = baseOf(type)
  return base ? Math.round(base.exp * RARE_ELITE_STAT.exp) : 0
}
