import { describe, it, expect } from 'vitest'
import { R8D2148, r8d2148Of, r8d2148Line, r8d2148Level, isR8D2148, r8d2148Ids } from '../shared/social/npcR8d2148'

describe('NPC 老练姿', () => {
  it('每人都有老练姿记录', () => {
    for (const key of Object.keys(R8D2148)) {
      const v = r8d2148Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2148Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2148)[0]
    const v = r8d2148Of(key)!
    v.text = '污染'
    expect(r8d2148Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2148Of(bad)).toBeNull()
      expect(r8d2148Line(bad)).toBe('')
      expect(r8d2148Level(bad)).toBe(0)
      expect(isR8D2148(bad)).toBe(false)
    }
  })

  it('r8d2148Ids 与表键一致', () => {
    expect(r8d2148Ids()).toEqual(Object.keys(R8D2148))
  })

  it('r8d2148Level / isR8D2148 一致', () => {
    for (const key of Object.keys(R8D2148)) expect(r8d2148Level(key)).toBe(r8d2148Of(key)!.level)
    const hit = Object.keys(R8D2148).find((k) => r8d2148Level(k) >= 3)!
    expect(isR8D2148(hit)).toBe(true)
    expect(isR8D2148('nope')).toBe(false)
  })

  it('r8d2148Line 含文字', () => {
    const key = Object.keys(R8D2148)[0]
    expect(r8d2148Line(key)).toContain(r8d2148Of(key)!.text)
  })
})
