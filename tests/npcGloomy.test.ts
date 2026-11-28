import { describe, it, expect } from 'vitest'
import { GLOOMIES, gloomyOf, gloomyLine, gloomyLevel, isGloomy, gloomyIds } from '../shared/social/npcGloomy'

describe('NPC 阴郁', () => {
  it('每人都有阴郁记录', () => {
    for (const key of Object.keys(GLOOMIES)) {
      const v = gloomyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('gloomyOf 返回副本，未知给 null', () => {
    const key = Object.keys(GLOOMIES)[0]
    const v = gloomyOf(key)!
    v.text = '污染'
    expect(gloomyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gloomyOf(bad)).toBeNull()
      expect(gloomyLine(bad)).toBe('')
      expect(gloomyLevel(bad)).toBe(0)
      expect(isGloomy(bad)).toBe(false)
    }
  })

  it('gloomyIds 与表键一致', () => {
    expect(gloomyIds()).toEqual(Object.keys(GLOOMIES))
  })

  it('gloomyLevel / isGloomy 一致', () => {
    for (const key of Object.keys(GLOOMIES)) expect(gloomyLevel(key)).toBe(gloomyOf(key)!.level)
    const hit = Object.keys(GLOOMIES).find((k) => gloomyLevel(k) >= 6)!
    expect(isGloomy(hit)).toBe(true)
    expect(isGloomy('nope')).toBe(false)
  })

  it('gloomyLine 含文字', () => {
    const key = Object.keys(GLOOMIES)[0]
    expect(gloomyLine(key)).toContain(gloomyOf(key)!.text)
  })
})
