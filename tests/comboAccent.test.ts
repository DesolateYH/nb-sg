import { describe, expect, it } from 'vitest'
import {
  COMBO_BEAT, comboAccent, comboCadence,
} from '../client/render/comboAccent'

describe('comboAccent 连击节奏重音', () => {
  it('第一下是普通拍，没有重音', () => {
    const a = comboAccent(1)
    expect(a.beat).toBe(0)
    expect(a.scale).toBe(1)
    expect(a.label).toBe('')
    expect(a.tint).toBe(0xffffff)
  })

  it('每第三下给一个重音：更大、更亮、带字', () => {
    const a = comboAccent(3)
    expect(a.beat).toBe(2)
    expect(a.scale).toBeGreaterThan(comboAccent(1).scale)
    expect(a.label).toBe('重击')
    expect(a.tint).not.toBe(0xffffff)
  })

  it('连击节拍循环，第四下回到普通拍', () => {
    expect(comboAccent(4).beat).toBe(0)
    expect(comboAccent(6).beat).toBe(2)
    expect(COMBO_BEAT).toBe(3)
  })

  it('小数连击数按 floor 处理', () => {
    expect(comboAccent(2.9).beat).toBe(1)
    expect(comboAccent(3.9).beat).toBe(2)
  })

  it('坏连击数退化为第一下', () => {
    for (const n of [NaN, Infinity, 0, -1, -5]) {
      expect(comboAccent(n)).toEqual(comboAccent(1))
    }
  })

  it('节奏相位给出当前拍在循环里的位置', () => {
    expect(comboCadence(1)).toEqual({ beat: 0, phase: 0 })
    expect(comboCadence(2).phase).toBeCloseTo(1 / COMBO_BEAT, 10)
    expect(comboCadence(3).phase).toBeCloseTo(2 / COMBO_BEAT, 10)
    expect(comboCadence(4).phase).toBe(0)
  })

  it('重音的缩放与音高随节拍单调递增', () => {
    const one = comboAccent(1)
    const two = comboAccent(2)
    const three = comboAccent(3)
    expect(two.scale).toBeGreaterThan(one.scale)
    expect(three.scale).toBeGreaterThan(two.scale)
    expect(three.pitch).toBeGreaterThan(one.pitch)
  })
})
