import { describe, it, expect } from 'vitest'
import { HEAVYHEARTEDS, heavyheartedOf, heavyheartedLine, heavyheartedLevel, isHeavyhearted, heavyheartedIds } from '../shared/social/npcHeavyhearted'

describe('NPC 沉重', () => {
  it('每人都有沉重记录', () => {
    for (const key of Object.keys(HEAVYHEARTEDS)) {
      const v = heavyheartedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('heavyheartedOf 返回副本，未知给 null', () => {
    const key = Object.keys(HEAVYHEARTEDS)[0]
    const v = heavyheartedOf(key)!
    v.text = '污染'
    expect(heavyheartedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(heavyheartedOf(bad)).toBeNull()
      expect(heavyheartedLine(bad)).toBe('')
      expect(heavyheartedLevel(bad)).toBe(0)
      expect(isHeavyhearted(bad)).toBe(false)
    }
  })

  it('heavyheartedIds 与表键一致', () => {
    expect(heavyheartedIds()).toEqual(Object.keys(HEAVYHEARTEDS))
  })

  it('heavyheartedLevel / isHeavyhearted 一致', () => {
    for (const key of Object.keys(HEAVYHEARTEDS)) expect(heavyheartedLevel(key)).toBe(heavyheartedOf(key)!.level)
    const hit = Object.keys(HEAVYHEARTEDS).find((k) => heavyheartedLevel(k) >= 6)!
    expect(isHeavyhearted(hit)).toBe(true)
    expect(isHeavyhearted('nope')).toBe(false)
  })

  it('heavyheartedLine 含文字', () => {
    const key = Object.keys(HEAVYHEARTEDS)[0]
    expect(heavyheartedLine(key)).toContain(heavyheartedOf(key)!.text)
  })
})
