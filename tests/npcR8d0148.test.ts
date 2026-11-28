import { describe, it, expect } from 'vitest'
import { R8D0148, r8d0148Of, r8d0148Line, r8d0148Level, isR8D0148, r8d0148Ids } from '../shared/social/npcR8d0148'

describe('NPC 老练感', () => {
  it('每人都有老练感记录', () => {
    for (const key of Object.keys(R8D0148)) {
      const v = r8d0148Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0148Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0148)[0]
    const v = r8d0148Of(key)!
    v.text = '污染'
    expect(r8d0148Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0148Of(bad)).toBeNull()
      expect(r8d0148Line(bad)).toBe('')
      expect(r8d0148Level(bad)).toBe(0)
      expect(isR8D0148(bad)).toBe(false)
    }
  })

  it('r8d0148Ids 与表键一致', () => {
    expect(r8d0148Ids()).toEqual(Object.keys(R8D0148))
  })

  it('r8d0148Level / isR8D0148 一致', () => {
    for (const key of Object.keys(R8D0148)) expect(r8d0148Level(key)).toBe(r8d0148Of(key)!.level)
    const hit = Object.keys(R8D0148).find((k) => r8d0148Level(k) >= 3)!
    expect(isR8D0148(hit)).toBe(true)
    expect(isR8D0148('nope')).toBe(false)
  })

  it('r8d0148Line 含文字', () => {
    const key = Object.keys(R8D0148)[0]
    expect(r8d0148Line(key)).toContain(r8d0148Of(key)!.text)
  })
})
