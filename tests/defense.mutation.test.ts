import { describe, expect, it } from 'vitest'
import { applyDefense, defenseOf, defensePenaltyOf, effectiveDefenseOf } from '../shared/defense'
import { ZERO_ATTRS, type Attrs } from '../shared/attrs'
import { STATUSES, type StatusInstance } from '../shared/status'

const a = (tizhi: number): Attrs => ({ ...ZERO_ATTRS, tizhi })
const pj = (mag: number, remain = 3): StatusInstance => ({ id: 'pojia', remain, mag }) as StatusInstance

describe('defense 变异硬化', () => {
  it('体质为 1 也派生 0.5 点防御（正数下界不能被抬到 1）', () => {
    expect(defenseOf(a(1))).toBe(0.5)
  })

  it('1 点伤害在高防御下仍参与减伤，不能被 dmg<=1 直接放过', () => {
    expect(applyDefense(1, 10000)).toBe(0)
  })

  it('非数组的状态列表按无破甲处理，返回 0', () => {
    expect(defensePenaltyOf(null as unknown as StatusInstance[])).toBe(0)
    expect(defensePenaltyOf(undefined as unknown as StatusInstance[])).toBe(0)
  })

  it('破甲计入防御点数；幅度 1 也算；同向只取最强一条', () => {
    expect(defensePenaltyOf([pj(1)])).toBe(1)
    expect(defensePenaltyOf([pj(5)])).toBe(5)
    expect(defensePenaltyOf([pj(3), pj(5)])).toBe(5)
    expect(defensePenaltyOf([pj(5), pj(3)])).toBe(5)
  })

  it('非破甲效果的状态不计入防御点数', () => {
    const other = Object.keys(STATUSES).find((k) => STATUSES[k as keyof typeof STATUSES].effect !== 'defenseDown')
    expect(other).toBeDefined()
    expect(defensePenaltyOf([{ id: other, remain: 3, mag: 9 } as unknown as StatusInstance])).toBe(0)
  })

  it('非法条目（null、原型链键、未知 id）跳过而不抛错', () => {
    expect(defensePenaltyOf([null as unknown as StatusInstance, pj(4)])).toBe(4)
    expect(defensePenaltyOf([{ id: 'toString', remain: 3, mag: 9 } as unknown as StatusInstance])).toBe(0)
    expect(defensePenaltyOf([{ id: 'nope', remain: 3, mag: 9 } as unknown as StatusInstance])).toBe(0)
  })

  it('剩余秒数为 0、NaN，或幅度为 0、NaN 的破甲不计；剩余 1 秒仍然生效', () => {
    expect(defensePenaltyOf([pj(5, 0)])).toBe(0)
    expect(defensePenaltyOf([pj(5, Number.NaN)])).toBe(0)
    expect(defensePenaltyOf([pj(0)])).toBe(0)
    expect(defensePenaltyOf([pj(Number.NaN)])).toBe(0)
    expect(defensePenaltyOf([pj(5, 1)])).toBe(5)
  })

  it('有效防御 = 体质防御减破甲，不低于 0', () => {
    expect(effectiveDefenseOf(a(20), [])).toBe(10)
    expect(effectiveDefenseOf(a(0), [])).toBe(0)
    expect(effectiveDefenseOf(a(20), [pj(4)])).toBe(6)
    expect(effectiveDefenseOf(a(20), [pj(30)])).toBe(0)
  })
})
