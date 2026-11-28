import { describe, it, expect } from 'vitest'
import {
  TALES, taleOf, taleLine, taleCount, taleMood, tale_ids,
} from '../shared/rumor/tavernTale'

describe('酒馆说书', () => {
  it('说书段子非空，字段齐全', () => {
    expect(TALES.length).toBeGreaterThan(0)
    for (const t of TALES) {
      expect(t.text.length).toBeGreaterThan(0)
      expect(typeof t.mood).toBe('number')
    }
  })

  it('taleOf 按 tick 轮转，坏 tick 退首段', () => {
    expect(taleOf(0)).toBe(TALES[0])
    expect(taleOf(NaN)).toBe(TALES[0])
    expect(taleOf(-1)).toBe(TALES[0])
    expect(taleOf(1.5)).toBe(TALES[0])
    expect(taleOf(Infinity)).toBe(TALES[0])
  })

  it('taleCount 与名录一致，tale_ids 列下标', () => {
    expect(taleCount()).toBe(TALES.length)
    expect(tale_ids()).toEqual(TALES.map((_, i) => i))
  })

  it('taleMood 是 -1/0/+1', () => {
    for (const t of TALES) expect([-1, 0, 1]).toContain(t.mood)
    expect(taleMood(NaN)).toBe(TALES[0].mood)
  })

  it('taleLine 含段子文本', () => {
    expect(taleLine(0)).toContain(TALES[0].text)
  })
})
