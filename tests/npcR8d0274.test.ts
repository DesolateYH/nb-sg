import { describe, it, expect } from 'vitest'
import { R8D0274, r8d0274Of, r8d0274Line, r8d0274Level, isR8D0274, r8d0274Ids } from '../shared/social/npcR8d0274'

describe('NPC 粗犷性', () => {
  it('每人都有粗犷性记录', () => {
    for (const key of Object.keys(R8D0274)) {
      const v = r8d0274Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0274Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0274)[0]
    const v = r8d0274Of(key)!
    v.text = '污染'
    expect(r8d0274Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0274Of(bad)).toBeNull()
      expect(r8d0274Line(bad)).toBe('')
      expect(r8d0274Level(bad)).toBe(0)
      expect(isR8D0274(bad)).toBe(false)
    }
  })

  it('r8d0274Ids 与表键一致', () => {
    expect(r8d0274Ids()).toEqual(Object.keys(R8D0274))
  })

  it('r8d0274Level / isR8D0274 一致', () => {
    for (const key of Object.keys(R8D0274)) expect(r8d0274Level(key)).toBe(r8d0274Of(key)!.level)
    const hit = Object.keys(R8D0274).find((k) => r8d0274Level(k) >= 4)!
    expect(isR8D0274(hit)).toBe(true)
    expect(isR8D0274('nope')).toBe(false)
  })

  it('r8d0274Line 含文字', () => {
    const key = Object.keys(R8D0274)[0]
    expect(r8d0274Line(key)).toContain(r8d0274Of(key)!.text)
  })
})
