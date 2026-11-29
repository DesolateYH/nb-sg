import { describe, it, expect } from 'vitest'
import { R8D0705, r8d0705Of, r8d0705Line, r8d0705Level, isR8D0705, r8d0705Ids } from '../shared/social/npcR8d0705'

describe('NPC 敏锐骨', () => {
  it('每人都有敏锐骨记录', () => {
    for (const key of Object.keys(R8D0705)) {
      const v = r8d0705Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0705Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0705)[0]
    const v = r8d0705Of(key)!
    v.text = '污染'
    expect(r8d0705Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0705Of(bad)).toBeNull()
      expect(r8d0705Line(bad)).toBe('')
      expect(r8d0705Level(bad)).toBe(0)
      expect(isR8D0705(bad)).toBe(false)
    }
  })

  it('r8d0705Ids 与表键一致', () => {
    expect(r8d0705Ids()).toEqual(Object.keys(R8D0705))
  })

  it('r8d0705Level / isR8D0705 一致', () => {
    for (const key of Object.keys(R8D0705)) expect(r8d0705Level(key)).toBe(r8d0705Of(key)!.level)
    const hit = Object.keys(R8D0705).find((k) => r8d0705Level(k) >= 5)!
    expect(isR8D0705(hit)).toBe(true)
    expect(isR8D0705('nope')).toBe(false)
  })

  it('r8d0705Line 含文字', () => {
    const key = Object.keys(R8D0705)[0]
    expect(r8d0705Line(key)).toContain(r8d0705Of(key)!.text)
  })
})
