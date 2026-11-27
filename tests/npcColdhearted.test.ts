import { describe, it, expect } from 'vitest'
import { COLDHEARTEDS, coldheartedOf, coldheartedLine, coldheartedLevel, isColdhearted, coldheartedIds } from '../shared/social/npcColdhearted'

describe('NPC 冷心', () => {
  it('每人都有冷心记录', () => {
    for (const key of Object.keys(COLDHEARTEDS)) {
      const v = coldheartedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('coldheartedOf 返回副本，未知给 null', () => {
    const key = Object.keys(COLDHEARTEDS)[0]
    const v = coldheartedOf(key)!
    v.text = '污染'
    expect(coldheartedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(coldheartedOf(bad)).toBeNull()
      expect(coldheartedLine(bad)).toBe('')
      expect(coldheartedLevel(bad)).toBe(0)
      expect(isColdhearted(bad)).toBe(false)
    }
  })

  it('coldheartedIds 与表键一致', () => {
    expect(coldheartedIds()).toEqual(Object.keys(COLDHEARTEDS))
  })

  it('coldheartedLevel / isColdhearted 一致', () => {
    for (const key of Object.keys(COLDHEARTEDS)) expect(coldheartedLevel(key)).toBe(coldheartedOf(key)!.level)
    const hit = Object.keys(COLDHEARTEDS).find((k) => coldheartedLevel(k) >= 6)!
    expect(isColdhearted(hit)).toBe(true)
    expect(isColdhearted('nope')).toBe(false)
  })

  it('coldheartedLine 含文字', () => {
    const key = Object.keys(COLDHEARTEDS)[0]
    expect(coldheartedLine(key)).toContain(coldheartedOf(key)!.text)
  })
})
