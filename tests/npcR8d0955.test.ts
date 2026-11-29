import { describe, it, expect } from 'vitest'
import { R8D0955, r8d0955Of, r8d0955Line, r8d0955Level, isR8D0955, r8d0955Ids } from '../shared/social/npcR8d0955'

describe('NPC 侠义锋', () => {
  it('每人都有侠义锋记录', () => {
    for (const key of Object.keys(R8D0955)) {
      const v = r8d0955Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0955Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0955)[0]
    const v = r8d0955Of(key)!
    v.text = '污染'
    expect(r8d0955Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0955Of(bad)).toBeNull()
      expect(r8d0955Line(bad)).toBe('')
      expect(r8d0955Level(bad)).toBe(0)
      expect(isR8D0955(bad)).toBe(false)
    }
  })

  it('r8d0955Ids 与表键一致', () => {
    expect(r8d0955Ids()).toEqual(Object.keys(R8D0955))
  })

  it('r8d0955Level / isR8D0955 一致', () => {
    for (const key of Object.keys(R8D0955)) expect(r8d0955Level(key)).toBe(r8d0955Of(key)!.level)
    const hit = Object.keys(R8D0955).find((k) => r8d0955Level(k) >= 5)!
    expect(isR8D0955(hit)).toBe(true)
    expect(isR8D0955('nope')).toBe(false)
  })

  it('r8d0955Line 含文字', () => {
    const key = Object.keys(R8D0955)[0]
    expect(r8d0955Line(key)).toContain(r8d0955Of(key)!.text)
  })
})
