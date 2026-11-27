import { describe, it, expect } from 'vitest'
import { ALOOFNESSES, aloofnessOf, aloofnessLine, aloofnessLevel, isAloof, aloofnessIds } from '../shared/social/npcAloofness'

describe('NPC 疏离', () => {
  it('每人都有疏离记录', () => {
    for (const key of Object.keys(ALOOFNESSES)) {
      const v = aloofnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('aloofnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(ALOOFNESSES)[0]
    const v = aloofnessOf(key)!
    v.text = '污染'
    expect(aloofnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(aloofnessOf(bad)).toBeNull()
      expect(aloofnessLine(bad)).toBe('')
      expect(aloofnessLevel(bad)).toBe(0)
      expect(isAloof(bad)).toBe(false)
    }
  })

  it('aloofnessIds 与表键一致', () => {
    expect(aloofnessIds()).toEqual(Object.keys(ALOOFNESSES))
  })

  it('aloofnessLevel / isAloof 一致', () => {
    for (const key of Object.keys(ALOOFNESSES)) expect(aloofnessLevel(key)).toBe(aloofnessOf(key)!.level)
    const hit = Object.keys(ALOOFNESSES).find((k) => aloofnessLevel(k) >= 6)!
    expect(isAloof(hit)).toBe(true)
    expect(isAloof('nope')).toBe(false)
  })

  it('aloofnessLine 含文字', () => {
    const key = Object.keys(ALOOFNESSES)[0]
    expect(aloofnessLine(key)).toContain(aloofnessOf(key)!.text)
  })
})
