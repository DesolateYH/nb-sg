import { describe, it, expect } from 'vitest'
import { R8D2580, r8d2580Of, r8d2580Line, r8d2580Level, isR8D2580, r8d2580Ids } from '../shared/social/npcR8d2580'

describe('NPC 温柔锐', () => {
  it('每人都有温柔锐记录', () => {
    for (const key of Object.keys(R8D2580)) {
      const v = r8d2580Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2580Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2580)[0]
    const v = r8d2580Of(key)!
    v.text = '污染'
    expect(r8d2580Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2580Of(bad)).toBeNull()
      expect(r8d2580Line(bad)).toBe('')
      expect(r8d2580Level(bad)).toBe(0)
      expect(isR8D2580(bad)).toBe(false)
    }
  })

  it('r8d2580Ids 与表键一致', () => {
    expect(r8d2580Ids()).toEqual(Object.keys(R8D2580))
  })

  it('r8d2580Level / isR8D2580 一致', () => {
    for (const key of Object.keys(R8D2580)) expect(r8d2580Level(key)).toBe(r8d2580Of(key)!.level)
    const hit = Object.keys(R8D2580).find((k) => r8d2580Level(k) >= 5)!
    expect(isR8D2580(hit)).toBe(true)
    expect(isR8D2580('nope')).toBe(false)
  })

  it('r8d2580Line 含文字', () => {
    const key = Object.keys(R8D2580)[0]
    expect(r8d2580Line(key)).toContain(r8d2580Of(key)!.text)
  })
})
