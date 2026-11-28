import { describe, it, expect } from 'vitest'
import { BOLDNESSES, boldnessOf, boldnessLine, boldnessLevel, isBold, boldnessIds } from '../shared/social/npcBoldness'

describe('NPC 胆气', () => {
  it('每人都有胆气记录', () => {
    for (const key of Object.keys(BOLDNESSES)) {
      const v = boldnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('boldnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(BOLDNESSES)[0]
    const v = boldnessOf(key)!
    v.text = '污染'
    expect(boldnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(boldnessOf(bad)).toBeNull()
      expect(boldnessLine(bad)).toBe('')
      expect(boldnessLevel(bad)).toBe(0)
      expect(isBold(bad)).toBe(false)
    }
  })

  it('boldnessIds 与表键一致', () => {
    expect(boldnessIds()).toEqual(Object.keys(BOLDNESSES))
  })

  it('boldnessLevel / isBold 一致', () => {
    for (const key of Object.keys(BOLDNESSES)) expect(boldnessLevel(key)).toBe(boldnessOf(key)!.level)
    const hit = Object.keys(BOLDNESSES).find((k) => boldnessLevel(k) >= 7)!
    expect(isBold(hit)).toBe(true)
    expect(isBold('nope')).toBe(false)
  })

  it('boldnessLine 含文字', () => {
    const key = Object.keys(BOLDNESSES)[0]
    expect(boldnessLine(key)).toContain(boldnessOf(key)!.text)
  })
})
