import { describe, it, expect } from 'vitest'
import { GRAVITIES, gravityOf, gravityLine, gravityLevel, isGraveType, gravityIds } from '../shared/social/npcGravity'

describe('NPC 庄重', () => {
  it('每人都有庄重记录', () => {
    for (const key of Object.keys(GRAVITIES)) {
      const v = gravityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('gravityOf 返回副本，未知给 null', () => {
    const key = Object.keys(GRAVITIES)[0]
    const v = gravityOf(key)!
    v.text = '污染'
    expect(gravityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gravityOf(bad)).toBeNull()
      expect(gravityLine(bad)).toBe('')
      expect(gravityLevel(bad)).toBe(0)
      expect(isGraveType(bad)).toBe(false)
    }
  })

  it('gravityIds 与表键一致', () => {
    expect(gravityIds()).toEqual(Object.keys(GRAVITIES))
  })

  it('gravityLevel / isGraveType 一致', () => {
    for (const key of Object.keys(GRAVITIES)) expect(gravityLevel(key)).toBe(gravityOf(key)!.level)
    const hit = Object.keys(GRAVITIES).find((k) => gravityLevel(k) >= 7)!
    expect(isGraveType(hit)).toBe(true)
    expect(isGraveType('nope')).toBe(false)
  })

  it('gravityLine 含文字', () => {
    const key = Object.keys(GRAVITIES)[0]
    expect(gravityLine(key)).toContain(gravityOf(key)!.text)
  })
})
