import { describe, it, expect } from 'vitest'
import { ASTUTES, astuteOf, astuteLine, astuteLevel, isAstute, astuteIds } from '../shared/social/npcAstute'

describe('NPC 敏锐', () => {
  it('每人都有敏锐记录', () => {
    for (const key of Object.keys(ASTUTES)) {
      const v = astuteOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('astuteOf 返回副本，未知给 null', () => {
    const key = Object.keys(ASTUTES)[0]
    const v = astuteOf(key)!
    v.text = '污染'
    expect(astuteOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(astuteOf(bad)).toBeNull()
      expect(astuteLine(bad)).toBe('')
      expect(astuteLevel(bad)).toBe(0)
      expect(isAstute(bad)).toBe(false)
    }
  })

  it('astuteIds 与表键一致', () => {
    expect(astuteIds()).toEqual(Object.keys(ASTUTES))
  })

  it('astuteLevel / isAstute 一致', () => {
    for (const key of Object.keys(ASTUTES)) expect(astuteLevel(key)).toBe(astuteOf(key)!.level)
    const hit = Object.keys(ASTUTES).find((k) => astuteLevel(k) >= 7)!
    expect(isAstute(hit)).toBe(true)
    expect(isAstute('nope')).toBe(false)
  })

  it('astuteLine 含文字', () => {
    const key = Object.keys(ASTUTES)[0]
    expect(astuteLine(key)).toContain(astuteOf(key)!.text)
  })
})
