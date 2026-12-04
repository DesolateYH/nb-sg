/**
 * 宠物训练道具：每次给一点经验，受等级门槛与每日次数限制。
 *
 * **全部数值都是 demo 自创**——官方资料没有宠物训练机制。
 * 纯函数，不进协议、不进存档；调用方自己记当日次数，本模块只做判定。
 * 等级上限复用 shared/pet.ts 的 PET_MAX_LEVEL，不另立一份。
 * 计划调用方：宠物面板「训练」按钮（尚未接线）。
 */
import { PET_MAX_LEVEL } from './pet'

/** 每只宠物每天最多训练的次数。demo 自创 */
export const PET_TRAIN_DAILY_CAP = 3

export interface PetTrainingItem {
  readonly id: string
  readonly name: string
  /** 宠物至少要达到的等级。demo 自创 */
  readonly minLevel: number
  /** 一次训练给的经验。demo 自创 */
  readonly exp: number
}

/** 训练道具表。demo 自创：官方没有宠物训练资料 */
export const PET_TRAINING_ITEMS: Readonly<Record<string, PetTrainingItem>> = Object.freeze({
  shadai: Object.freeze({ id: 'shadai', name: '沙袋', minLevel: 1, exp: 10 }),
  lingqiu: Object.freeze({ id: 'lingqiu', name: '灵球', minLevel: 5, exp: 20 }),
  xuejing: Object.freeze({ id: 'xuejing', name: '雪晶', minLevel: 10, exp: 40 }),
})

export type PetTrainReason = 'ok' | 'unknown' | 'level' | 'cap'

export interface PetTrainResult {
  readonly ok: boolean
  readonly reason: PetTrainReason
  /** 本次获得的经验，拒绝时为 0 */
  readonly exp: number
}

function itemOf(id: unknown): PetTrainingItem | null {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(PET_TRAINING_ITEMS, id)
    ? PET_TRAINING_ITEMS[id]
    : null
}

/**
 * 判定一次训练。顺序：道具未知 → 次数已满 → 等级不足。
 * 今日次数非有限时按已满处理，宠物等级非有限按 1 级、超过上限夹到 PET_MAX_LEVEL。
 */
export function petTrainGain(itemId: unknown, petLevel: unknown, usedToday: unknown): PetTrainResult {
  const item = itemOf(itemId)
  if (!item) return { ok: false, reason: 'unknown', exp: 0 }
  if (typeof usedToday !== 'number' || !Number.isFinite(usedToday) || usedToday < 0 || usedToday >= PET_TRAIN_DAILY_CAP) {
    return { ok: false, reason: 'cap', exp: 0 }
  }
  const lv = typeof petLevel === 'number' && Number.isFinite(petLevel)
    ? Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(petLevel)))
    : 1
  if (lv < item.minLevel) return { ok: false, reason: 'level', exp: 0 }
  return { ok: true, reason: 'ok', exp: item.exp }
}
