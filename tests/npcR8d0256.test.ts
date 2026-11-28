import { describe, it, expect } from 'vitest'
import { R8D0256, r8d0256Of, r8d0256Line, r8d0256Level, isR8D0256, r8d0256Ids } from '../shared/social/npcR8d0256'

describe('NPC 仁厚性', () => {
  it('每人都有仁厚性记录', () => {
    for (const key of Object.keys(R8D0256)) {
      const v = r8d0256Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0256Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0256)[0]
    const v = r8d0256Of(key)!
    v.text = '污染'
    expect(r8d0256Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0256Of(bad)).toBeNull()
      expect(r8d0256Line(bad)).toBe('')
      expect(r8d0256Level(bad)).toBe(0)
      expect(isR8D0256(bad)).toBe(false)
    }
  })

  it('r8d0256Ids 与表键一致', () => {
    expect(r8d0256Ids()).toEqual(Object.keys(R8D0256))
  })

  it('r8d0256Level / isR8D0256 一致', () => {
    for (const key of Object.keys(R8D0256)) expect(r8d0256Level(key)).toBe(r8d0256Of(key)!.level)
    const hit = Object.keys(R8D0256).find((k) => r8d0256Level(k) >= 1)!
    expect(isR8D0256(hit)).toBe(true)
    expect(isR8D0256('nope')).toBe(false)
  })

  it('r8d0256Line 含文字', () => {
    const key = Object.keys(R8D0256)[0]
    expect(r8d0256Line(key)).toContain(r8d0256Of(key)!.text)
  })
})
