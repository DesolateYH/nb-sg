/**
 * 进化链展示：从某只灵兽起，沿表往后列出每一环的形态与进化门槛。
 *
 * 图鉴详情用它画「灵蝶 → 雪铃 → …」这一行。链长与防环沿用 petEvolutionOf 的
 * 三跳上限，同一形态不会重复出现。进化门槛来自 PET_SPECIES（demo 自创）。
 * 纯函数，不进协议、不进存档。
 * 计划调用方：图鉴详情的进化链一行（尚未接线）。
 */
import { PET_SPECIES, isPetId } from './pet'
import type { PetId, PetSpecies } from './pet'

export interface PetChainStep {
  readonly form: PetId
  readonly name: string
  /** 进化到下一环所需等级；终点形态为 0 */
  readonly evolveAt: number
}

/** 与 petEvolutionOf 的跳数上限一致：起点加三跳，最多四环 */
const MAX_STEPS = 4

export function petChainOf(id: unknown): PetChainStep[] {
  if (!isPetId(id)) return []
  const out: PetChainStep[] = []
  const seen = new Set<PetId>()
  let cur: PetId | null = id
  while (cur !== null && out.length < MAX_STEPS && !seen.has(cur)) {
    seen.add(cur)
    const s: PetSpecies = PET_SPECIES[cur]
    const last: boolean = !s.evolveTo || s.evolveAt <= 0
    out.push({ form: cur, name: s.name, evolveAt: last ? 0 : s.evolveAt })
    cur = last ? null : s.evolveTo
  }
  return out
}
