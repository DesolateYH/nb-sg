import { describe, it, expect } from 'vitest'
import { DARINGS, daringOf, daringLine, daringLevel, isDaring, daringIds } from '../shared/social/npcDaring'

describe('NPC 大胆', () => {
  it('每人都有大胆记录', () => {
    for (const key of Object.keys(DARINGS)) {
      const v = daringOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('daringOf 返回副本，未知给 null', () => {
    const key = Object.keys(DARINGS)[0]
    const v = daringOf(key)!
    v.text = '污染'
    expect(daringOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(daringOf(bad)).toBeNull()
      expect(daringLine(bad)).toBe('')
      expect(daringLevel(bad)).toBe(0)
      expect(isDaring(bad)).toBe(false)
    }
  })

  it('daringIds 与表键一致', () => {
    expect(daringIds()).toEqual(Object.keys(DARINGS))
  })

  it('daringLevel / isDaring 一致', () => {
    for (const key of Object.keys(DARINGS)) expect(daringLevel(key)).toBe(daringOf(key)!.level)
    const hit = Object.keys(DARINGS).find((k) => daringLevel(k) >= 7)!
    expect(isDaring(hit)).toBe(true)
    expect(isDaring('nope')).toBe(false)
  })

  it('daringLine 含文字', () => {
    const key = Object.keys(DARINGS)[0]
    expect(daringLine(key)).toContain(daringOf(key)!.text)
  })
})
