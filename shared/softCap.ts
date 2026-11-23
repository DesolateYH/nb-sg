/**
 * 属性软上限（demo 自创）。
 *
 * 等级、装备、天赋三条通道叠加后，主属性可能远超职业初始值，线性收益会让
 * 后期一味堆一条属性。软上限让超出部分半价折算：不超过时逐位不变，
 * 超过后收益递减但不封死。官方没有公布这类规则，全部是 demo 自创。
 *
 * 纯数据、不进协议。
 */

import { type Attrs } from './attrs'

/** 软上限 100 点（demo 自创） */
export const SOFT_CAP = 100
/** 超出部分按 50% 折算（demo 自创） */
export const SOFT_RATE = 0.5

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/** 单条属性的软上限折算 */
export function softCapAttr(value: number): number {
  const v = num(value)
  if (v <= SOFT_CAP) return v
  const out = SOFT_CAP + (v - SOFT_CAP) * SOFT_RATE
  return Number.isFinite(out) ? out : SOFT_CAP
}

/** 四属性逐条折算。脏属性对象按全零处理 */
export function applySoftCaps(attrs: Attrs): Attrs {
  const o = attrs && typeof attrs === 'object'
    ? (attrs as unknown as Record<string, unknown>) : {}
  return {
    wuli: softCapAttr(o.wuli as number),
    zhili: softCapAttr(o.zhili as number),
    tizhi: softCapAttr(o.tizhi as number),
    minjie: softCapAttr(o.minjie as number),
  }
}
