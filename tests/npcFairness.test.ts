import { describe, it, expect } from 'vitest'
import { FAIRNESSES, fairnessOf, fairnessLine, fairnessLevel, isFair, fairnessIds } from '../shared/social/npcFairness'

describe('NPC 公道', () => {
  it('每人都有公道记录', () => {
    for (const key of Object.keys(FAIRNESSES)) {
      const v = fairnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('fairnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(FAIRNESSES)[0]
    const v = fairnessOf(key)!
    v.text = '污染'
    expect(fairnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(fairnessOf(bad)).toBeNull()
      expect(fairnessLine(bad)).toBe('')
      expect(fairnessLevel(bad)).toBe(0)
      expect(isFair(bad)).toBe(false)
    }
  })

  it('fairnessIds 与表键一致', () => {
    expect(fairnessIds()).toEqual(Object.keys(FAIRNESSES))
  })

  it('fairnessLevel / isFair 一致', () => {
    for (const key of Object.keys(FAIRNESSES)) expect(fairnessLevel(key)).toBe(fairnessOf(key)!.level)
    const hit = Object.keys(FAIRNESSES).find((k) => fairnessLevel(k) >= 7)!
    expect(isFair(hit)).toBe(true)
    expect(isFair('nope')).toBe(false)
  })

  it('fairnessLine 含文字', () => {
    const key = Object.keys(FAIRNESSES)[0]
    expect(fairnessLine(key)).toContain(fairnessOf(key)!.text)
  })
})
