import { describe, it, expect } from 'vitest'
import { PANICKIES, panickyOf, panickyLine, panickyLevel, isPanicky, panickyIds } from '../shared/social/npcPanicky'

describe('NPC 慌张', () => {
  it('每人都有慌张记录', () => {
    for (const key of Object.keys(PANICKIES)) {
      const v = panickyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('panickyOf 返回副本，未知给 null', () => {
    const key = Object.keys(PANICKIES)[0]
    const v = panickyOf(key)!
    v.text = '污染'
    expect(panickyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(panickyOf(bad)).toBeNull()
      expect(panickyLine(bad)).toBe('')
      expect(panickyLevel(bad)).toBe(0)
      expect(isPanicky(bad)).toBe(false)
    }
  })

  it('panickyIds 与表键一致', () => {
    expect(panickyIds()).toEqual(Object.keys(PANICKIES))
  })

  it('panickyLevel / isPanicky 一致', () => {
    for (const key of Object.keys(PANICKIES)) expect(panickyLevel(key)).toBe(panickyOf(key)!.level)
    const hit = Object.keys(PANICKIES).find((k) => panickyLevel(k) >= 6)!
    expect(isPanicky(hit)).toBe(true)
    expect(isPanicky('nope')).toBe(false)
  })

  it('panickyLine 含文字', () => {
    const key = Object.keys(PANICKIES)[0]
    expect(panickyLine(key)).toContain(panickyOf(key)!.text)
  })
})
