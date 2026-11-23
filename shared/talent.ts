/**
 * 天赋点。
 *
 * QQ三国 官方《人物属性》页明写「初始属性由系统按职业特色固定分配，
 * 玩家不能进行相关操作」（见 reference §4），所以**官方没有自由属性点**。
 * 这里的天赋系统是 **demo 自创**，目的是给「打怪→变强」加一条可自主选择的
 * 成长通道：等级发点、玩家在四属性里分配，与装备并列为等级之外的第二条曲线。
 *
 * 纯数据、不进协议：alloc 与 spent 由存档/协议带来的部分由调用方负责，
 * 本文件只做校验与派生。
 */

import { ZERO_ATTRS, type Attrs } from './attrs'

/** 5 级起发点，每级 1 点（demo 自创） */
export const TALENT_START_LEVEL = 5
/** 总点数上限（demo 自创） */
export const TALENT_POINT_CAP = 50
/** 单属性可投上限（demo 自创，防止全点一条属性压倒职业特色） */
export const TALENT_ATTR_CAP = 20

export type TalentKey = keyof Attrs
export interface TalentAlloc extends Attrs {}
export interface TalentState {
  alloc: TalentAlloc
  spent: number
}

const KEYS: readonly TalentKey[] = ['wuli', 'zhili', 'tizhi', 'minjie']
const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0)

/** 该等级累计发放的天赋点。非有限等级按 1 级处理，不越权发点 */
export function talentPointsAt(level: number): number {
  if (!Number.isFinite(level)) return 0
  const lv = Math.max(1, Math.floor(level))
  return Math.min(TALENT_POINT_CAP, Math.max(0, lv - TALENT_START_LEVEL + 1))
}

/** 已分配的点数换成属性加成。1 点 = 1 点属性，与装备加成同一单位 */
export function talentBonus(alloc: Partial<TalentAlloc> | null | undefined): Attrs {
  if (!alloc || typeof alloc !== 'object') return { ...ZERO_ATTRS }
  const o = alloc as unknown as Record<string, unknown>
  return {
    wuli: num(o.wuli),
    zhili: num(o.zhili),
    tizhi: num(o.tizhi),
    minjie: num(o.minjie),
  }
}

/**
 * 投入 1 点到某条属性。点数用尽、属性到上限、属性名非法时原样返回
 *（新对象，调用方可以安全地「无变化」重放）。spent 是脏数据时按 0 起算。
 */
export function allocatePoint(state: TalentState, key: TalentKey, earned: number): TalentState {
  const spent = num(state?.spent)
  const budget = num(earned)
  if (!KEYS.includes(key)) return { alloc: talentBonus(state?.alloc), spent }
  if (spent >= budget) return { alloc: talentBonus(state?.alloc), spent }
  const alloc = talentBonus(state?.alloc)
  if (alloc[key] >= TALENT_ATTR_CAP) return { alloc, spent }
  return { alloc: { ...alloc, [key]: alloc[key] + 1 }, spent: spent + 1 }
}

/** 重置天赋：点数全退，已花归零 */
export function respecTalent(state: TalentState): TalentState {
  return { alloc: { ...ZERO_ATTRS }, spent: 0 }
}
