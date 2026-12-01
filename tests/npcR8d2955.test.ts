import { describe, it, expect } from 'vitest'
import { R8D2955, r8d2955Of, r8d2955Line, r8d2955Level, isR8D2955, r8d2955Ids } from '../shared/social/npcR8d2955'

describe('NPC 侠义穆', () => {
  it('每人都有侠义穆记录', () => {
    for (const key of Object.keys(R8D2955)) {
      const v = r8d2955Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2955Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2955)[0]
    const v = r8d2955Of(key)!
    v.text = '污染'
    expect(r8d2955Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2955Of(bad)).toBeNull()
      expect(r8d2955Line(bad)).toBe('')
      expect(r8d2955Level(bad)).toBe(0)
      expect(isR8D2955(bad)).toBe(false)
    }
  })

  it('r8d2955Ids 与表键一致', () => {
    expect(r8d2955Ids()).toEqual(Object.keys(R8D2955))
  })

  it('r8d2955Level / isR8D2955 一致', () => {
    for (const key of Object.keys(R8D2955)) expect(r8d2955Level(key)).toBe(r8d2955Of(key)!.level)
    const hit = Object.keys(R8D2955).find((k) => r8d2955Level(k) >= 5)!
    expect(isR8D2955(hit)).toBe(true)
    expect(isR8D2955('nope')).toBe(false)
  })

  it('r8d2955Line 含文字', () => {
    const key = Object.keys(R8D2955)[0]
    expect(r8d2955Line(key)).toContain(r8d2955Of(key)!.text)
  })
})
