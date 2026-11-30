import { describe, it, expect } from 'vitest'
import { R8D1955, r8d1955Of, r8d1955Line, r8d1955Level, isR8D1955, r8d1955Ids } from '../shared/social/npcR8d1955'

describe('NPC 侠义怀', () => {
  it('每人都有侠义怀记录', () => {
    for (const key of Object.keys(R8D1955)) {
      const v = r8d1955Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1955Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1955)[0]
    const v = r8d1955Of(key)!
    v.text = '污染'
    expect(r8d1955Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1955Of(bad)).toBeNull()
      expect(r8d1955Line(bad)).toBe('')
      expect(r8d1955Level(bad)).toBe(0)
      expect(isR8D1955(bad)).toBe(false)
    }
  })

  it('r8d1955Ids 与表键一致', () => {
    expect(r8d1955Ids()).toEqual(Object.keys(R8D1955))
  })

  it('r8d1955Level / isR8D1955 一致', () => {
    for (const key of Object.keys(R8D1955)) expect(r8d1955Level(key)).toBe(r8d1955Of(key)!.level)
    const hit = Object.keys(R8D1955).find((k) => r8d1955Level(k) >= 5)!
    expect(isR8D1955(hit)).toBe(true)
    expect(isR8D1955('nope')).toBe(false)
  })

  it('r8d1955Line 含文字', () => {
    const key = Object.keys(R8D1955)[0]
    expect(r8d1955Line(key)).toContain(r8d1955Of(key)!.text)
  })
})
