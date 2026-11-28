import { describe, it, expect } from 'vitest'
import { OPTIMISMS, optimismOf, optimismLine, optimismLevel, isOptimistic, optimismIds } from '../shared/social/npcOptimism'

describe('NPC 乐观', () => {
  it('每人都有乐观记录', () => {
    for (const key of Object.keys(OPTIMISMS)) {
      const v = optimismOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('optimismOf 返回副本，未知给 null', () => {
    const key = Object.keys(OPTIMISMS)[0]
    const v = optimismOf(key)!
    v.text = '污染'
    expect(optimismOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(optimismOf(bad)).toBeNull()
      expect(optimismLine(bad)).toBe('')
      expect(optimismLevel(bad)).toBe(0)
      expect(isOptimistic(bad)).toBe(false)
    }
  })

  it('optimismIds 与表键一致', () => {
    expect(optimismIds()).toEqual(Object.keys(OPTIMISMS))
  })

  it('optimismLevel / isOptimistic 一致', () => {
    for (const key of Object.keys(OPTIMISMS)) expect(optimismLevel(key)).toBe(optimismOf(key)!.level)
    const hit = Object.keys(OPTIMISMS).find((k) => optimismLevel(k) >= 7)!
    expect(isOptimistic(hit)).toBe(true)
    expect(isOptimistic('nope')).toBe(false)
  })

  it('optimismLine 含文字', () => {
    const key = Object.keys(OPTIMISMS)[0]
    expect(optimismLine(key)).toContain(optimismOf(key)!.text)
  })
})
