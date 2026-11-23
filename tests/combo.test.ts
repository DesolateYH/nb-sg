import { describe, expect, it } from 'vitest'
import { COMBO_WINDOW_S, advanceCombo, comboBonus, comboDamage, emptyCombo, type ComboState } from '../shared/combo'

describe('连招：窗口内换招叠加伤害加成', () => {
  it('初始 0 连，第一次出招算 1 连', () => {
    const s = advanceCombo(emptyCombo(), 10, 0)
    expect(s.count).toBe(1)
    expect(s.lastSlot).toBe(0)
    expect(s.lastAt).toBe(10)
  })

  it('窗口内第一次普攻（slot=-1）也算起手 1 连，不能被哨兵值吞掉', () => {
    expect(advanceCombo(emptyCombo(), 0.5, -1).count).toBe(1)
    expect(advanceCombo(emptyCombo(), 1, Number.NaN).count).toBe(1)
  })

  it('3 秒内换招递增连击，同一招重复不递增', () => {
    let s = advanceCombo(emptyCombo(), 10, 0)
    s = advanceCombo(s, 12, 1)
    expect(s.count).toBe(2)
    s = advanceCombo(s, 13, 1)
    expect(s.count).toBe(2)
    s = advanceCombo(s, 13.5, 2)
    expect(s.count).toBe(3)
  })

  it('超出窗口重新从 1 连开始', () => {
    let s = advanceCombo(emptyCombo(), 10, 0)
    s = advanceCombo(s, 11, 1)
    s = advanceCombo(s, 20, 0)
    expect(s.count).toBe(1)
    expect(s.lastAt).toBe(20)
  })

  it('连击加成每多一连 +5%，封顶 5 连（+20%）', () => {
    expect(comboBonus(0)).toBeCloseTo(1, 10)
    expect(comboBonus(1)).toBeCloseTo(1, 10)
    expect(comboBonus(3)).toBeCloseTo(1.1, 10)
    expect(comboBonus(5)).toBeCloseTo(1.2, 10)
    expect(comboBonus(100)).toBeCloseTo(1.2, 10)
    expect(comboDamage(100, { count: 3 } as ComboState)).toBe(110)
  })

  it('脏输入不产生 NaN 或无限连击', () => {
    expect(advanceCombo(emptyCombo(), Number.NaN, 0).count).toBe(1)
    expect(comboBonus(Number.NaN)).toBeCloseTo(1, 10)
    expect(comboDamage(Number.NaN, emptyCombo())).toBe(0)
    expect(COMBO_WINDOW_S).toBe(3)
  })
})
