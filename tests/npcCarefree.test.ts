import { describe, it, expect } from 'vitest'
import { CAREFREES, carefreeOf, carefreeLine, carefreeLevel, isCarefree, carefreeIds } from '../shared/social/npcCarefree'

describe('NPC 不拘小节', () => {
  it('每人都有不拘小节记录', () => {
    for (const key of Object.keys(CAREFREES)) {
      const v = carefreeOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('carefreeOf 返回副本，未知给 null', () => {
    const key = Object.keys(CAREFREES)[0]
    const v = carefreeOf(key)!
    v.text = '污染'
    expect(carefreeOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(carefreeOf(bad)).toBeNull()
      expect(carefreeLine(bad)).toBe('')
      expect(carefreeLevel(bad)).toBe(0)
      expect(isCarefree(bad)).toBe(false)
    }
  })

  it('carefreeIds 与表键一致', () => {
    expect(carefreeIds()).toEqual(Object.keys(CAREFREES))
  })

  it('carefreeLevel / isCarefree 一致', () => {
    for (const key of Object.keys(CAREFREES)) expect(carefreeLevel(key)).toBe(carefreeOf(key)!.level)
    const hit = Object.keys(CAREFREES).find((k) => carefreeLevel(k) >= 6)!
    expect(isCarefree(hit)).toBe(true)
    expect(isCarefree('nope')).toBe(false)
  })

  it('carefreeLine 含文字', () => {
    const key = Object.keys(CAREFREES)[0]
    expect(carefreeLine(key)).toContain(carefreeOf(key)!.text)
  })
})
