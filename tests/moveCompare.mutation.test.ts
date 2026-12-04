import { describe, expect, it } from 'vitest'
import { dmgPerSecondOf } from '../shared/moveCompare'
import type { MoveDef } from '../shared/classes'

const move = (spec: Record<string, unknown>, cd: number, castTime = 0): MoveDef =>
  ({ name: 'x', level: 1, cd, castTime, spec, official: { level: 1, range: null } }) as unknown as MoveDef

describe('moveCompare 变异硬化：角色守卫、非有限倍率与取整方向', () => {
  it('非伤害招式即使带数字倍率也返回 null', () => {
    expect(dmgPerSecondOf(move({ kind: 'ally_heal', dmgMul: 2 }, 1))).toBeNull()
  })

  it('无穷大的伤害倍率返回 null，不得输出 Infinity', () => {
    expect(dmgPerSecondOf(move({ kind: 'targeted', dmgMul: Number.POSITIVE_INFINITY }, 1))).toBeNull()
  })

  it('伤害倍率的百分位半值向上取整（0.125 → 13 个百分点）', () => {
    expect(dmgPerSecondOf(move({ kind: 'targeted', dmgMul: 0.125 }, 1))).toBeCloseTo(0.13, 10)
  })

  it('一轮时长的百分位半值向上取整（0.125 秒 → 13 个百分点）', () => {
    expect(dmgPerSecondOf(move({ kind: 'targeted', dmgMul: 1 }, 0.125))).toBeCloseTo(7.69, 10)
  })

  it('一轮时长为正但四舍五入到 0 个百分点时返回 null，不除以零', () => {
    expect(dmgPerSecondOf(move({ kind: 'targeted', dmgMul: 1 }, 0.001))).toBeNull()
  })
})
