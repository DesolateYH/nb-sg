import { describe, expect, it } from 'vitest'
import { magicResistOf, magicMitigationOf, applyMagicResist } from '../shared/magicResist'
import { ZERO_ATTRS } from '../shared/attrs'

const zhili = (n: number) => ({ ...ZERO_ATTRS, zhili: n })

describe('法术抗性：智力派生魔抗，与物防对称（demo 自创）', () => {
  it('智力每点 0.4 魔抗', () => {
    expect(magicResistOf(ZERO_ATTRS)).toBe(0)
    expect(magicResistOf(zhili(10))).toBeCloseTo(4, 10)
    expect(magicResistOf(zhili(100))).toBeCloseTo(40, 10)
  })

  it('减伤率 d/(d+100) 封顶 60%', () => {
    expect(magicMitigationOf(0)).toBe(0)
    expect(magicMitigationOf(100)).toBeCloseTo(0.5, 10)
    expect(magicMitigationOf(10000)).toBe(0.6)
  })

  it('应用魔抗后伤害四舍五入，无视魔抗时逐位不变', () => {
    expect(applyMagicResist(100, 100)).toBe(50)
    expect(applyMagicResist(100, 100, true)).toBe(100)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(magicResistOf(zhili(Number.NaN))).toBe(0)
    expect(magicMitigationOf(-10)).toBe(0)
    expect(applyMagicResist(Number.NaN, 100)).toBe(0)
    expect(applyMagicResist(100, Number.NaN)).toBe(100)
  })
})
