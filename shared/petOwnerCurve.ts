/**
 * 宠物与主人的等级关系：宠物等级上限跟随主人，超出主人的部分折损经验。
 *
 * **全部数值都是 demo 自创**——官方资料没有宠物与主人等级的关系。
 * 纯函数，不进协议、不进存档；主人等级与宠物等级都是已知输入，两端同算同值。
 * 等级上限复用 shared/pet.ts 的 PET_MAX_LEVEL。
 * 计划调用方：宠物获得经验的入口，先经 petExpScaled 折算，再交给 gainPetExp（尚未接线）。
 */
import { PET_MAX_LEVEL } from './pet'

/** 单次经验入参的上限，防止超大值把折算推进非精确区。demo 自创 */
const EXP_INPUT_CAP = 1_000_000_000
/** 每超出主人一级扣的千分比。demo 自创 */
const PENALTY_PER_LEVEL = 100
/** 折损后的下限千分比，宠物再高也不会白打。demo 自创 */
const MIN_PERMILLE = 200

function ownerLevelOf(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(1, Math.floor(v)) : 1
}

/** 宠物等级上限 = 主人等级，夹在 [1, PET_MAX_LEVEL]；主人等级非有限按 1 级 */
export function petLevelCapOf(ownerLevel: unknown): number {
  return Math.min(PET_MAX_LEVEL, ownerLevelOf(ownerLevel))
}

/**
 * 经验保留的千分比。宠物不高于主人时为 1000；每超出一级少 100，最低 200。
 * 主人等级非有限按 1 级；宠物等级非有限按最不利的下限处理（失败封闭，不给满额）。
 */
export function petExpPermille(petLevel: unknown, ownerLevel: unknown): number {
  if (typeof petLevel === 'number' && !Number.isFinite(petLevel)) return MIN_PERMILLE
  const pl = typeof petLevel === 'number' ? Math.floor(petLevel) : 1
  const over = pl - ownerLevelOf(ownerLevel)
  if (over <= 0) return 1000
  return Math.max(MIN_PERMILLE, 1000 - over * PENALTY_PER_LEVEL)
}

/**
 * 折算后的经验。先取整、再封顶到 EXP_INPUT_CAP，最后按千分比折算。
 * 经验非正或非有限时给 0。结果不会超过入参。
 */
export function petExpScaled(amount: unknown, petLevel: unknown, ownerLevel: unknown): number {
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) return 0
  const base = Math.min(Math.floor(amount), EXP_INPUT_CAP)
  return Math.floor((base * petExpPermille(petLevel, ownerLevel)) / 1000)
}
