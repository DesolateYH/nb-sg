/**
 * 宠物出场前的血量建议：按当前血量占上限的比例给出「可出战 / 建议休整 / 不宜出战」。
 *
 * 上限来自 shared/pet.ts 的 petMaxHp（已含等级与进化），本模块不另存数值。
 * 比例阈值 60% / 30% 为 demo 自创。血量超过上限按满血；未知 id、非有限血量、
 * 上限不为正的输入一律返回 unknown，不给出建议。
 * 计划调用方：宠物出战选择面板（尚未接线）。纯函数，不进协议、不进存档。
 */
import { petMaxHp, petOf } from './pet'
import type { PetInstance } from './pet'

export type PetReadinessState = 'ready' | 'wounded' | 'down' | 'unknown'

export interface PetReadiness {
  readonly state: PetReadinessState
  readonly text: string
}

/** demo 自创阈值：六成以上可出战，三成以上建议休整 */
const READY_RATIO = 0.6
const WOUNDED_RATIO = 0.3

const UNKNOWN: PetReadiness = Object.freeze({ state: 'unknown', text: '状态未知' })

export function petCombatReadiness(pet: unknown): PetReadiness {
  if (typeof pet !== 'object' || pet === null) return UNKNOWN
  const p = pet as PetInstance
  if (!petOf(p.id) || !Number.isFinite(p.hp)) return UNKNOWN
  const max = petMaxHp(p)
  if (!(max > 0)) return UNKNOWN
  const ratio = Math.min(1, Math.max(0, p.hp / max))
  if (ratio >= READY_RATIO) return { state: 'ready', text: '状态良好，可以出战' }
  if (ratio >= WOUNDED_RATIO) return { state: 'wounded', text: '受伤，建议先休整再出战' }
  return { state: 'down', text: '濒危，不宜出战，需先恢复' }
}
