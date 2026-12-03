/**
 * 宠物里程碑：等级、进化与亲密度档位达成时点亮的成就式节点。
 *
 * **阈值、名称与奖励全部是 demo 自创**——官方资料没有宠物里程碑。
 * 纯派生：只吃 (id, 等级, 亲密度)，不进协议、不进存档，两端各算同值。
 * 没有进化链的灵兽不列出进化里程碑，避免一条永远点不亮的项挡住「下一个目标」。
 * 计划调用方：宠物面板的里程碑列表与「下一目标」一行（尚未接线）。
 */
import { PET_MAX_LEVEL, isPetId, petEvolutionOf, PET_SPECIES } from './pet'
import { PET_AFFECTION_TIERS, clampAffection } from './petAffection'

export type PetMilestoneKey =
  | 'level5'
  | 'level10'
  | 'evolve'
  | 'level20'
  | 'bond'
  | 'level30'
  | 'devotion'

export interface PetMilestoneDef {
  readonly key: PetMilestoneKey
  readonly name: string
  /** 给玩家看的达成条件 */
  readonly need: string
  /** 达成后一次性的亲密度奖励。demo 自创 */
  readonly affectionReward: number
}

/** 里程碑表，按表顺序展示。demo 自创 */
export const PET_MILESTONES: readonly PetMilestoneDef[] = Object.freeze([
  Object.freeze({ key: 'level5', name: '初次历练', need: '等级达到 5', affectionReward: 10 }),
  Object.freeze({ key: 'level10', name: '小有所成', need: '等级达到 10', affectionReward: 20 }),
  Object.freeze({ key: 'evolve', name: '灵兽进化', need: '进化到下一形态', affectionReward: 30 }),
  Object.freeze({ key: 'level20', name: '灵性渐显', need: '等级达到 20', affectionReward: 40 }),
  Object.freeze({ key: 'bond', name: '心意相通', need: '亲密度达到「亲近」', affectionReward: 50 }),
  Object.freeze({ key: 'level30', name: '满级圆满', need: `等级达到 ${PET_MAX_LEVEL}`, affectionReward: 60 }),
  Object.freeze({ key: 'devotion', name: '生死相随', need: '亲密度达到「挚爱」', affectionReward: 80 }),
])

export interface PetMilestoneRow extends PetMilestoneDef {
  readonly reached: boolean
}

function levelOf(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 1
}

/** 某灵兽适用的里程碑及达成状态。未知 id 返回空列表 */
export function petMilestonesOf(id: unknown, level: unknown, affection: unknown): PetMilestoneRow[] {
  if (!isPetId(id)) return []
  const lv = levelOf(level)
  const aff = clampAffection(affection)
  const hasChain = PET_SPECIES[id].evolveTo !== null
  const evoStage = petEvolutionOf(id, lv).stage
  const reachedOf: Readonly<Record<PetMilestoneKey, boolean>> = {
    level5: lv >= 5,
    level10: lv >= 10,
    evolve: evoStage >= 2,
    level20: lv >= 20,
    bond: aff >= PET_AFFECTION_TIERS[2].min,
    level30: lv >= PET_MAX_LEVEL,
    devotion: aff >= PET_AFFECTION_TIERS[3].min,
  }
  return PET_MILESTONES
    .filter((m) => m.key !== 'evolve' || hasChain)
    .map((m) => ({ ...m, reached: reachedOf[m.key] }))
}

/** 按表顺序的第一个未达成里程碑；全部达成或未知 id 返回 null */
export function nextPetMilestone(id: unknown, level: unknown, affection: unknown): PetMilestoneRow | null {
  return petMilestonesOf(id, level, affection).find((r) => !r.reached) ?? null
}
