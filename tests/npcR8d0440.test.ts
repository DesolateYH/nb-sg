import { describe, it, expect } from 'vitest'
import { R8D0440, r8d0440Of, r8d0440Line, r8d0440Level, isR8D0440, r8d0440Ids } from '../shared/social/npcR8d0440'

describe('NPC 亲切气', () => {
  it('每人都有亲切气记录', () => {
    for (const key of Object.keys(R8D0440)) {
      const v = r8d0440Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0440Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0440)[0]
    const v = r8d0440Of(key)!
    v.text = '污染'
    expect(r8d0440Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0440Of(bad)).toBeNull()
      expect(r8d0440Line(bad)).toBe('')
      expect(r8d0440Level(bad)).toBe(0)
      expect(isR8D0440(bad)).toBe(false)
    }
  })

  it('r8d0440Ids 与表键一致', () => {
    expect(r8d0440Ids()).toEqual(Object.keys(R8D0440))
  })

  it('r8d0440Level / isR8D0440 一致', () => {
    for (const key of Object.keys(R8D0440)) expect(r8d0440Level(key)).toBe(r8d0440Of(key)!.level)
    const hit = Object.keys(R8D0440).find((k) => r8d0440Level(k) >= 5)!
    expect(isR8D0440(hit)).toBe(true)
    expect(isR8D0440('nope')).toBe(false)
  })

  it('r8d0440Line 含文字', () => {
    const key = Object.keys(R8D0440)[0]
    expect(r8d0440Line(key)).toContain(r8d0440Of(key)!.text)
  })
})
