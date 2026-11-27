import { describe, it, expect } from 'vitest'
import { CYNICALS, cynicalOf, cynicalLine, cynicalLevel, isCynical, cynicalIds } from '../shared/social/npcCynical'

describe('NPC 愤世嫉俗', () => {
  it('每人都有愤世嫉俗记录', () => {
    for (const key of Object.keys(CYNICALS)) {
      const v = cynicalOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cynicalOf 返回副本，未知给 null', () => {
    const key = Object.keys(CYNICALS)[0]
    const v = cynicalOf(key)!
    v.text = '污染'
    expect(cynicalOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cynicalOf(bad)).toBeNull()
      expect(cynicalLine(bad)).toBe('')
      expect(cynicalLevel(bad)).toBe(0)
      expect(isCynical(bad)).toBe(false)
    }
  })

  it('cynicalIds 与表键一致', () => {
    expect(cynicalIds()).toEqual(Object.keys(CYNICALS))
  })

  it('cynicalLevel / isCynical 一致', () => {
    for (const key of Object.keys(CYNICALS)) expect(cynicalLevel(key)).toBe(cynicalOf(key)!.level)
    const hit = Object.keys(CYNICALS).find((k) => cynicalLevel(k) >= 6)!
    expect(isCynical(hit)).toBe(true)
    expect(isCynical('nope')).toBe(false)
  })

  it('cynicalLine 含文字', () => {
    const key = Object.keys(CYNICALS)[0]
    expect(cynicalLine(key)).toContain(cynicalOf(key)!.text)
  })
})
