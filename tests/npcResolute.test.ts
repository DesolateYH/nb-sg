import { describe, it, expect } from 'vitest'
import { RESOLUTES, resoluteOf, resoluteLine, resoluteLevel, isResolute, resoluteIds } from '../shared/social/npcResolute'

describe('NPC 果决', () => {
  it('每人都有果决记录', () => {
    for (const key of Object.keys(RESOLUTES)) {
      const v = resoluteOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('resoluteOf 返回副本，未知给 null', () => {
    const key = Object.keys(RESOLUTES)[0]
    const v = resoluteOf(key)!
    v.text = '污染'
    expect(resoluteOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(resoluteOf(bad)).toBeNull()
      expect(resoluteLine(bad)).toBe('')
      expect(resoluteLevel(bad)).toBe(0)
      expect(isResolute(bad)).toBe(false)
    }
  })

  it('resoluteIds 与表键一致', () => {
    expect(resoluteIds()).toEqual(Object.keys(RESOLUTES))
  })

  it('resoluteLevel / isResolute 一致', () => {
    for (const key of Object.keys(RESOLUTES)) expect(resoluteLevel(key)).toBe(resoluteOf(key)!.level)
    const hit = Object.keys(RESOLUTES).find((k) => resoluteLevel(k) >= 7)!
    expect(isResolute(hit)).toBe(true)
    expect(isResolute('nope')).toBe(false)
  })

  it('resoluteLine 含文字', () => {
    const key = Object.keys(RESOLUTES)[0]
    expect(resoluteLine(key)).toContain(resoluteOf(key)!.text)
  })
})
