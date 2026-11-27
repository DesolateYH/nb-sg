import { describe, it, expect } from 'vitest'
import { AWKWARDNESSES, awkwardnessOf, awkwardnessLine, awkwardnessLevel, isAwkwardType, awkwardnessIds } from '../shared/social/npcAwkwardness'

describe('NPC 笨拙', () => {
  it('每人都有笨拙记录', () => {
    for (const key of Object.keys(AWKWARDNESSES)) {
      const v = awkwardnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('awkwardnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(AWKWARDNESSES)[0]
    const v = awkwardnessOf(key)!
    v.text = '污染'
    expect(awkwardnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(awkwardnessOf(bad)).toBeNull()
      expect(awkwardnessLine(bad)).toBe('')
      expect(awkwardnessLevel(bad)).toBe(0)
      expect(isAwkwardType(bad)).toBe(false)
    }
  })

  it('awkwardnessIds 与表键一致', () => {
    expect(awkwardnessIds()).toEqual(Object.keys(AWKWARDNESSES))
  })

  it('awkwardnessLevel / isAwkwardType 一致', () => {
    for (const key of Object.keys(AWKWARDNESSES)) expect(awkwardnessLevel(key)).toBe(awkwardnessOf(key)!.level)
    const hit = Object.keys(AWKWARDNESSES).find((k) => awkwardnessLevel(k) >= 6)!
    expect(isAwkwardType(hit)).toBe(true)
    expect(isAwkwardType('nope')).toBe(false)
  })

  it('awkwardnessLine 含文字', () => {
    const key = Object.keys(AWKWARDNESSES)[0]
    expect(awkwardnessLine(key)).toContain(awkwardnessOf(key)!.text)
  })
})
