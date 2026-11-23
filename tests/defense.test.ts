import { describe, expect, it } from 'vitest'
import { applyDefense, defenseOf, mitigationOf } from '../shared/defense'
import { ZERO_ATTRS, type Attrs } from '../shared/attrs'

const a = (tizhi: number): Attrs => ({ ...ZERO_ATTRS, tizhi })

describe('防御与无视防御（demo 自创公式，官方只给了「无视防御」这一机制名）', () => {
  it('防御由体质派生，每点体质 0.5 点防御', () => {
    expect(defenseOf(ZERO_ATTRS)).toBe(0)
    expect(defenseOf(a(20))).toBe(10)
    expect(defenseOf(a(100))).toBe(50)
  })

  it('减伤率 = 防御/(防御+100)，封顶 60%', () => {
    expect(mitigationOf(0)).toBe(0)
    expect(mitigationOf(100)).toBeCloseTo(0.5, 10)
    expect(mitigationOf(10000)).toBe(0.6)
  })

  it('applyDefense 按减伤率缩放并四舍五入', () => {
    expect(applyDefense(100, 100)).toBe(50)
    expect(applyDefense(99, 100)).toBe(50)
  })

  it('无视防御时伤害逐位不变（官方幻剑离火机制）', () => {
    expect(applyDefense(100, 100, true)).toBe(100)
    expect(applyDefense(100, 10000, true)).toBe(100)
  })

  it('脏输入不产生 NaN / 负防御 / 负伤害', () => {
    expect(defenseOf(a(Number.NaN))).toBe(0)
    expect(mitigationOf(Number.NaN)).toBe(0)
    expect(mitigationOf(-100)).toBe(0)
    expect(applyDefense(Number.NaN, 100)).toBe(0)
    expect(applyDefense(-5, 100)).toBe(0)
    expect(applyDefense(100, Number.NaN)).toBe(100)
  })
})
