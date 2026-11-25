import { describe, it, expect } from 'vitest'
import { emptyCombo } from '../shared/combo'
import {
  COMBO_EPS,
  comboWindowOpen,
  comboStep,
  comboEdgeDamage,
} from '../shared/comboBoundary'
import type { ComboState } from '../shared/combo'

describe('comboBoundary R1 核心边界判定', () => {
  it('comboWindowOpen 窗口边界含等号，时间倒流/坏值关门', () => {
    expect(COMBO_EPS).toBeGreaterThan(0)
    expect(comboWindowOpen(13, 10)).toBe(true)
    expect(comboWindowOpen(13 + COMBO_EPS / 2, 10)).toBe(true)
    expect(comboWindowOpen(13.0001, 10)).toBe(false)
    expect(comboWindowOpen(9, 10)).toBe(false)
    expect(comboWindowOpen(NaN, 10)).toBe(false)
    expect(comboWindowOpen(10, NaN)).toBe(false)
  })

  it('comboStep 归一化脏状态后委托 advanceCombo，单次出招仍是 1 连', () => {
    expect(comboStep(emptyCombo(), 10, 0).count).toBe(1)
    const dirty = {
      count: Number.MAX_SAFE_INTEGER, lastAt: NaN, lastSlot: 'x',
    } as unknown as ComboState
    expect(comboStep(dirty, 10, 0).count).toBe(1)
    expect(comboStep({ count: 2, lastAt: 10, lastSlot: 1 }, 12, 2).count).toBe(3)
  })

  it('comboEdgeDamage 整数基点加成，坏输入归零', () => {
    expect(comboEdgeDamage(100, { count: 3 } as ComboState, '', '')).toBe(110)
    expect(comboEdgeDamage(100, { count: 1 } as ComboState, '旋风箭', '追风逐电')).toBe(115)
    expect(comboEdgeDamage(100, { count: 3 } as ComboState, '旋风箭', '追风逐电')).toBe(125)
    expect(comboEdgeDamage(NaN, { count: 3 } as ComboState, '', '')).toBe(0)
  })
})
