import { describe, it, expect } from 'vitest'
import { WARMHEARTEDS, warmheartedOf, warmheartedLine, warmheartedLevel, isWarmhearted, warmheartedIds } from '../shared/social/npcWarmhearted'

describe('NPC 热心', () => {
  it('每人都有热心记录', () => {
    for (const key of Object.keys(WARMHEARTEDS)) {
      const v = warmheartedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('warmheartedOf 返回副本，未知给 null', () => {
    const key = Object.keys(WARMHEARTEDS)[0]
    const v = warmheartedOf(key)!
    v.text = '污染'
    expect(warmheartedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(warmheartedOf(bad)).toBeNull()
      expect(warmheartedLine(bad)).toBe('')
      expect(warmheartedLevel(bad)).toBe(0)
      expect(isWarmhearted(bad)).toBe(false)
    }
  })

  it('warmheartedIds 与表键一致', () => {
    expect(warmheartedIds()).toEqual(Object.keys(WARMHEARTEDS))
  })

  it('warmheartedLevel / isWarmhearted 一致', () => {
    for (const key of Object.keys(WARMHEARTEDS)) expect(warmheartedLevel(key)).toBe(warmheartedOf(key)!.level)
    const hit = Object.keys(WARMHEARTEDS).find((k) => warmheartedLevel(k) >= 7)!
    expect(isWarmhearted(hit)).toBe(true)
    expect(isWarmhearted('nope')).toBe(false)
  })

  it('warmheartedLine 含文字', () => {
    const key = Object.keys(WARMHEARTEDS)[0]
    expect(warmheartedLine(key)).toContain(warmheartedOf(key)!.text)
  })
})
