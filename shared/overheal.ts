/**
 * 过量治疗转护盾（demo 自创）。
 *
 * 满血时吃到大加血等于完全浪费——把溢出的一半转成临时护盾，
 * 让治疗在满血时也有价值，同时给后续承伤留一层缓冲。
 * 比例与上限都是 demo 自创，官方没有这类规则。
 *
 * 纯数据、不进协议：调用方拿结果去改 hp 与已有的吸收盾状态。
 */

/** 溢出转盾比例 50%（demo 自创） */
export const OVERHEAL_RATIO = 0.5
/** 单次转盾上限 30 点（demo 自创） */
export const OVERHEAL_CAP = 30

export interface OverhealResult {
  /** 实际回的血 */
  healed: number
  /** 由溢出量转成的护盾值 */
  shield: number
}

/**
 * 一次治疗的分配。先补满缺失血量，剩下的按 OVERHEAL_RATIO 转盾并封顶。
 * 脏输入一律 {0,0}，不写 NaN 进血量或盾量。
 */
export function overhealResult(
  heal: number, hp: number, maxHp: number,
): OverhealResult {
  if (!Number.isFinite(heal) || heal <= 0) return { healed: 0, shield: 0 }
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0 || hp < 0) {
    return { healed: 0, shield: 0 }
  }
  const missing = Math.max(0, maxHp - hp)
  const healed = Math.min(heal, missing)
  const overflow = Math.max(0, heal - healed)
  const shield = Math.min(OVERHEAL_CAP, Math.floor(overflow * OVERHEAL_RATIO))
  if (!Number.isFinite(healed) || !Number.isFinite(shield)) return { healed: 0, shield: 0 }
  return { healed: Math.floor(healed), shield }
}
