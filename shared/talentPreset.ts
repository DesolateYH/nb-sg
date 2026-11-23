/**
 * 天赋预设（demo 自创）。
 *
 * 手动点 20 点天赋对休闲玩家太繁琐，给三套一键方案：输出/生存/敏捷。
 * 每套都用满 20 点但不越过单属性上限，玩家选中后仍可手动微调。
 * 官方没有天赋系统，全部是 demo 自创。
 *
 * 纯数据、不进协议。
 */

import { ZERO_ATTRS, type Attrs } from './attrs'
import { TALENT_ATTR_CAP, type TalentAlloc, type TalentState } from './talent'

export const PRESET_NAMES = ['输出', '生存', '敏捷'] as const
export type PresetName = (typeof PRESET_NAMES)[number]

const PRESETS: Record<PresetName, TalentAlloc> = {
  输出: { wuli: 8, zhili: 8, tizhi: 2, minjie: 2 },
  生存: { wuli: 2, zhili: 2, tizhi: 16, minjie: 0 },
  敏捷: { wuli: 4, zhili: 4, tizhi: 2, minjie: 10 },
}

function valid(name: unknown): name is PresetName {
  return typeof name === 'string'
    && (PRESET_NAMES as readonly string[]).includes(name)
}

/** 取一套预设的分配状态；未知预设返回 null */
export function presetOf(name: string): TalentState | null {
  if (!valid(name)) return null
  const alloc = PRESETS[name]
  return {
    alloc: { ...alloc },
    spent: alloc.wuli + alloc.zhili + alloc.tizhi + alloc.minjie,
  }
}

/** 预设对应的属性加成；未知预设返回全零 */
export function presetBonus(name: string): Attrs {
  const s = presetOf(name)
  return s ? s.alloc : { ...ZERO_ATTRS }
}

/** 单属性上限的守卫，供测试/调用方核对预设没有越界 */
export const PRESET_ATTR_CAP = TALENT_ATTR_CAP
