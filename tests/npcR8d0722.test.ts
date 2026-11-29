import { describe, it, expect } from 'vitest'
import { R8D0722, r8d0722Of, r8d0722Line, r8d0722Level, isR8D0722, r8d0722Ids } from '../shared/social/npcR8d0722'

describe('NPC 严谨骨', () => {
  it('每人都有严谨骨记录', () => {
    for (const key of Object.keys(R8D0722)) {
      const v = r8d0722Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0722Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0722)[0]
    const v = r8d0722Of(key)!
    v.text = '污染'
    expect(r8d0722Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0722Of(bad)).toBeNull()
      expect(r8d0722Line(bad)).toBe('')
      expect(r8d0722Level(bad)).toBe(0)
      expect(isR8D0722(bad)).toBe(false)
    }
  })

  it('r8d0722Ids 与表键一致', () => {
    expect(r8d0722Ids()).toEqual(Object.keys(R8D0722))
  })

  it('r8d0722Level / isR8D0722 一致', () => {
    for (const key of Object.keys(R8D0722)) expect(r8d0722Level(key)).toBe(r8d0722Of(key)!.level)
    const hit = Object.keys(R8D0722).find((k) => r8d0722Level(k) >= 2)!
    expect(isR8D0722(hit)).toBe(true)
    expect(isR8D0722('nope')).toBe(false)
  })

  it('r8d0722Line 含文字', () => {
    const key = Object.keys(R8D0722)[0]
    expect(r8d0722Line(key)).toContain(r8d0722Of(key)!.text)
  })
})
