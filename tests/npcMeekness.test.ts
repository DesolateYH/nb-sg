import { describe, it, expect } from 'vitest'
import { MEEKNESSS, meeknessOf, meeknessLine, meeknessLevel, isMeek, meeknessIds } from '../shared/social/npcMeekness'

describe('NPC 谦卑', () => {
  it('每人都有谦卑记录', () => {
    for (const key of Object.keys(MEEKNESSS)) {
      const v = meeknessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('meeknessOf 返回副本，未知给 null', () => {
    const key = Object.keys(MEEKNESSS)[0]
    const v = meeknessOf(key)!
    v.text = '污染'
    expect(meeknessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(meeknessOf(bad)).toBeNull()
      expect(meeknessLine(bad)).toBe('')
      expect(meeknessLevel(bad)).toBe(0)
      expect(isMeek(bad)).toBe(false)
    }
  })

  it('meeknessIds 与表键一致', () => {
    expect(meeknessIds()).toEqual(Object.keys(MEEKNESSS))
  })

  it('meeknessLevel / isMeek 一致', () => {
    for (const key of Object.keys(MEEKNESSS)) expect(meeknessLevel(key)).toBe(meeknessOf(key)!.level)
    const hit = Object.keys(MEEKNESSS).find((k) => meeknessLevel(k) >= 6)!
    expect(isMeek(hit)).toBe(true)
    expect(isMeek('nope')).toBe(false)
  })

  it('meeknessLine 含文字', () => {
    const key = Object.keys(MEEKNESSS)[0]
    expect(meeknessLine(key)).toContain(meeknessOf(key)!.text)
  })
})
