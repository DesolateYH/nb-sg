import { describe, it, expect } from 'vitest'
import { R8D2274, r8d2274Of, r8d2274Line, r8d2274Level, isR8D2274, r8d2274Ids } from '../shared/social/npcR8d2274'

describe('NPC 粗犷态', () => {
  it('每人都有粗犷态记录', () => {
    for (const key of Object.keys(R8D2274)) {
      const v = r8d2274Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2274Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2274)[0]
    const v = r8d2274Of(key)!
    v.text = '污染'
    expect(r8d2274Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2274Of(bad)).toBeNull()
      expect(r8d2274Line(bad)).toBe('')
      expect(r8d2274Level(bad)).toBe(0)
      expect(isR8D2274(bad)).toBe(false)
    }
  })

  it('r8d2274Ids 与表键一致', () => {
    expect(r8d2274Ids()).toEqual(Object.keys(R8D2274))
  })

  it('r8d2274Level / isR8D2274 一致', () => {
    for (const key of Object.keys(R8D2274)) expect(r8d2274Level(key)).toBe(r8d2274Of(key)!.level)
    const hit = Object.keys(R8D2274).find((k) => r8d2274Level(k) >= 4)!
    expect(isR8D2274(hit)).toBe(true)
    expect(isR8D2274('nope')).toBe(false)
  })

  it('r8d2274Line 含文字', () => {
    const key = Object.keys(R8D2274)[0]
    expect(r8d2274Line(key)).toContain(r8d2274Of(key)!.text)
  })
})
