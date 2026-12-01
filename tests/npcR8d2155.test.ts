import { describe, it, expect } from 'vitest'
import { R8D2155, r8d2155Of, r8d2155Line, r8d2155Level, isR8D2155, r8d2155Ids } from '../shared/social/npcR8d2155'

describe('NPC 侠义姿', () => {
  it('每人都有侠义姿记录', () => {
    for (const key of Object.keys(R8D2155)) {
      const v = r8d2155Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2155Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2155)[0]
    const v = r8d2155Of(key)!
    v.text = '污染'
    expect(r8d2155Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2155Of(bad)).toBeNull()
      expect(r8d2155Line(bad)).toBe('')
      expect(r8d2155Level(bad)).toBe(0)
      expect(isR8D2155(bad)).toBe(false)
    }
  })

  it('r8d2155Ids 与表键一致', () => {
    expect(r8d2155Ids()).toEqual(Object.keys(R8D2155))
  })

  it('r8d2155Level / isR8D2155 一致', () => {
    for (const key of Object.keys(R8D2155)) expect(r8d2155Level(key)).toBe(r8d2155Of(key)!.level)
    const hit = Object.keys(R8D2155).find((k) => r8d2155Level(k) >= 5)!
    expect(isR8D2155(hit)).toBe(true)
    expect(isR8D2155('nope')).toBe(false)
  })

  it('r8d2155Line 含文字', () => {
    const key = Object.keys(R8D2155)[0]
    expect(r8d2155Line(key)).toContain(r8d2155Of(key)!.text)
  })
})
