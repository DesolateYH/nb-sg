import { describe, it, expect } from 'vitest'
import { SURLIES, surlyOf, surlyLine, surlyLevel, isSurly, surlyIds } from '../shared/social/npcSurly'

describe('NPC 乖戾', () => {
  it('每人都有乖戾记录', () => {
    for (const key of Object.keys(SURLIES)) {
      const v = surlyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('surlyOf 返回副本，未知给 null', () => {
    const key = Object.keys(SURLIES)[0]
    const v = surlyOf(key)!
    v.text = '污染'
    expect(surlyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(surlyOf(bad)).toBeNull()
      expect(surlyLine(bad)).toBe('')
      expect(surlyLevel(bad)).toBe(0)
      expect(isSurly(bad)).toBe(false)
    }
  })

  it('surlyIds 与表键一致', () => {
    expect(surlyIds()).toEqual(Object.keys(SURLIES))
  })

  it('surlyLevel / isSurly 一致', () => {
    for (const key of Object.keys(SURLIES)) expect(surlyLevel(key)).toBe(surlyOf(key)!.level)
    const hit = Object.keys(SURLIES).find((k) => surlyLevel(k) >= 6)!
    expect(isSurly(hit)).toBe(true)
    expect(isSurly('nope')).toBe(false)
  })

  it('surlyLine 含文字', () => {
    const key = Object.keys(SURLIES)[0]
    expect(surlyLine(key)).toContain(surlyOf(key)!.text)
  })
})
