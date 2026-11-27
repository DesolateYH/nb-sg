import { describe, it, expect } from 'vitest'
import { PUNCTUALS, punctualOf, punctualLine, punctualLevel, isPunctual, punctualIds } from '../shared/social/npcPunctual'

describe('NPC 守时', () => {
  it('每人都有守时记录', () => {
    for (const key of Object.keys(PUNCTUALS)) {
      const v = punctualOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('punctualOf 返回副本，未知给 null', () => {
    const key = Object.keys(PUNCTUALS)[0]
    const v = punctualOf(key)!
    v.text = '污染'
    expect(punctualOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(punctualOf(bad)).toBeNull()
      expect(punctualLine(bad)).toBe('')
      expect(punctualLevel(bad)).toBe(0)
      expect(isPunctual(bad)).toBe(false)
    }
  })

  it('punctualIds 与表键一致', () => {
    expect(punctualIds()).toEqual(Object.keys(PUNCTUALS))
  })

  it('punctualLevel / isPunctual 一致', () => {
    for (const key of Object.keys(PUNCTUALS)) expect(punctualLevel(key)).toBe(punctualOf(key)!.level)
    const hit = Object.keys(PUNCTUALS).find((k) => punctualLevel(k) >= 7)!
    expect(isPunctual(hit)).toBe(true)
    expect(isPunctual('nope')).toBe(false)
  })

  it('punctualLine 含文字', () => {
    const key = Object.keys(PUNCTUALS)[0]
    expect(punctualLine(key)).toContain(punctualOf(key)!.text)
  })
})
