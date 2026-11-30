import { describe, it, expect } from 'vitest'
import { R8D1958, r8d1958Of, r8d1958Line, r8d1958Level, isR8D1958, r8d1958Ids } from '../shared/social/npcR8d1958'

describe('NPC 善良怀', () => {
  it('每人都有善良怀记录', () => {
    for (const key of Object.keys(R8D1958)) {
      const v = r8d1958Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1958Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1958)[0]
    const v = r8d1958Of(key)!
    v.text = '污染'
    expect(r8d1958Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1958Of(bad)).toBeNull()
      expect(r8d1958Line(bad)).toBe('')
      expect(r8d1958Level(bad)).toBe(0)
      expect(isR8D1958(bad)).toBe(false)
    }
  })

  it('r8d1958Ids 与表键一致', () => {
    expect(r8d1958Ids()).toEqual(Object.keys(R8D1958))
  })

  it('r8d1958Level / isR8D1958 一致', () => {
    for (const key of Object.keys(R8D1958)) expect(r8d1958Level(key)).toBe(r8d1958Of(key)!.level)
    const hit = Object.keys(R8D1958).find((k) => r8d1958Level(k) >= 3)!
    expect(isR8D1958(hit)).toBe(true)
    expect(isR8D1958('nope')).toBe(false)
  })

  it('r8d1958Line 含文字', () => {
    const key = Object.keys(R8D1958)[0]
    expect(r8d1958Line(key)).toContain(r8d1958Of(key)!.text)
  })
})
