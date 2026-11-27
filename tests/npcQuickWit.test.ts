import { describe, it, expect } from 'vitest'
import { QUICKWITS, quickwitOf, quickwitLine, quickwitLevel, isQuickWitted, quickwitIds } from '../shared/social/npcQuickWit'

describe('NPC 机敏', () => {
  it('每人都有机敏记录', () => {
    for (const key of Object.keys(QUICKWITS)) {
      const v = quickwitOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('quickwitOf 返回副本，未知给 null', () => {
    const key = Object.keys(QUICKWITS)[0]
    const v = quickwitOf(key)!
    v.text = '污染'
    expect(quickwitOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(quickwitOf(bad)).toBeNull()
      expect(quickwitLine(bad)).toBe('')
      expect(quickwitLevel(bad)).toBe(0)
      expect(isQuickWitted(bad)).toBe(false)
    }
  })

  it('quickwitIds 与表键一致', () => {
    expect(quickwitIds()).toEqual(Object.keys(QUICKWITS))
  })

  it('quickwitLevel / isQuickWitted 一致', () => {
    for (const key of Object.keys(QUICKWITS)) expect(quickwitLevel(key)).toBe(quickwitOf(key)!.level)
    const hit = Object.keys(QUICKWITS).find((k) => quickwitLevel(k) >= 7)!
    expect(isQuickWitted(hit)).toBe(true)
    expect(isQuickWitted('nope')).toBe(false)
  })

  it('quickwitLine 含文字', () => {
    const key = Object.keys(QUICKWITS)[0]
    expect(quickwitLine(key)).toContain(quickwitOf(key)!.text)
  })
})
