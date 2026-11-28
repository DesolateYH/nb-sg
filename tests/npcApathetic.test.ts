import { describe, it, expect } from 'vitest'
import { APATHETICS, apatheticOf, apatheticLine, apatheticLevel, isApathetic, apatheticIds } from '../shared/social/npcApathetic'

describe('NPC 漠不关心', () => {
  it('每人都有漠不关心记录', () => {
    for (const key of Object.keys(APATHETICS)) {
      const v = apatheticOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('apatheticOf 返回副本，未知给 null', () => {
    const key = Object.keys(APATHETICS)[0]
    const v = apatheticOf(key)!
    v.text = '污染'
    expect(apatheticOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(apatheticOf(bad)).toBeNull()
      expect(apatheticLine(bad)).toBe('')
      expect(apatheticLevel(bad)).toBe(0)
      expect(isApathetic(bad)).toBe(false)
    }
  })

  it('apatheticIds 与表键一致', () => {
    expect(apatheticIds()).toEqual(Object.keys(APATHETICS))
  })

  it('apatheticLevel / isApathetic 一致', () => {
    for (const key of Object.keys(APATHETICS)) expect(apatheticLevel(key)).toBe(apatheticOf(key)!.level)
    const hit = Object.keys(APATHETICS).find((k) => apatheticLevel(k) >= 6)!
    expect(isApathetic(hit)).toBe(true)
    expect(isApathetic('nope')).toBe(false)
  })

  it('apatheticLine 含文字', () => {
    const key = Object.keys(APATHETICS)[0]
    expect(apatheticLine(key)).toContain(apatheticOf(key)!.text)
  })
})
