/**
 * 宠物距离下一次进化还差多少级：给玩家看的一行提示。
 *
 * 形态与阶段都从 petEvolutionOf 现算，进化门槛来自 PET_SPECIES 的 evolveAt。
 * 等级非有限按 1 级，超过上限按满级。纯函数，不进协议、不进存档。
 * 计划调用方：宠物面板形态区下方的进化提示（尚未接线）。
 */
import { PET_MAX_LEVEL, PET_SPECIES, isPetId, petEvolutionOf } from './pet'
import type { PetId } from './pet'

export type PetEvolutionState = 'unknown' | 'final' | 'pending'

export interface PetEvolutionHint {
  readonly state: PetEvolutionState
  /** 下一形态；终点形态与未知 id 为 null */
  readonly nextForm: PetId | null
  /** 还差的级数；终点形态与未知 id 为 0 */
  readonly levelsLeft: number
  readonly text: string
}

function clampLevel(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 1
  return Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(v)))
}

export function petEvolutionHint(id: unknown, level: unknown): PetEvolutionHint {
  if (!isPetId(id)) return { state: 'unknown', nextForm: null, levelsLeft: 0, text: '' }
  const lv = clampLevel(level)
  const cur = PET_SPECIES[petEvolutionOf(id, lv).form as PetId]
  if (!cur.evolveTo || cur.evolveAt <= 0) {
    return { state: 'final', nextForm: null, levelsLeft: 0, text: `${cur.name}已是终点形态` }
  }
  const levelsLeft = Math.max(0, cur.evolveAt - lv)
  const next = PET_SPECIES[cur.evolveTo].name
  return {
    state: 'pending',
    nextForm: cur.evolveTo,
    levelsLeft,
    text: `再升 ${levelsLeft} 级可进化为${next}`,
  }
}
