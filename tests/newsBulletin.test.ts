import { describe, it, expect } from 'vitest'
import {
  BULLETINS, bulletinAt, bulletinLine, bulletinCount, isUrgent, bulletinIds,
} from '../shared/rumor/newsBulletin'

describe('江湖快报', () => {
  it('快报条目非空，字段齐全', () => {
    expect(BULLETINS.length).toBeGreaterThan(0)
    for (const b of BULLETINS) {
      expect(b.id.length).toBeGreaterThan(0)
      expect(b.text.length).toBeGreaterThan(0)
      expect(b.priority).toBeGreaterThan(0)
    }
  })

  it('bulletinAt 按 tick 轮转，坏 tick 退首条', () => {
    expect(bulletinAt(0)).toBe(BULLETINS[0])
    expect(bulletinAt(NaN)).toBe(BULLETINS[0])
    expect(bulletinAt(-1)).toBe(BULLETINS[0])
    expect(bulletinAt(1.5)).toBe(BULLETINS[0])
  })

  it('bulletinCount 与名录一致，bulletinIds 列全部 id', () => {
    expect(bulletinCount()).toBe(BULLETINS.length)
    expect(bulletinIds()).toContain(BULLETINS[0].id)
  })

  it('isUrgent 只认高优先级', () => {
    const urgent = BULLETINS.find((b) => b.priority >= 3)!
    expect(isUrgent(urgent.id)).toBe(true)
    expect(isUrgent('nope')).toBe(false)
    expect(isUrgent('toString')).toBe(false)
  })

  it('bulletinLine 含文本', () => {
    expect(bulletinLine(0)).toContain(BULLETINS[0].text)
  })
})
