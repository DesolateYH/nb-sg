import { describe, it, expect } from 'vitest'
import { R8D2722, r8d2722Of, r8d2722Line, r8d2722Level, isR8D2722, r8d2722Ids } from '../shared/social/npcR8d2722'

describe('NPC 严谨朗', () => {
  it('每人都有严谨朗记录', () => {
    for (const key of Object.keys(R8D2722)) {
      const v = r8d2722Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2722Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2722)[0]
    const v = r8d2722Of(key)!
    v.text = '污染'
    expect(r8d2722Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2722Of(bad)).toBeNull()
      expect(r8d2722Line(bad)).toBe('')
      expect(r8d2722Level(bad)).toBe(0)
      expect(isR8D2722(bad)).toBe(false)
    }
  })

  it('r8d2722Ids 与表键一致', () => {
    expect(r8d2722Ids()).toEqual(Object.keys(R8D2722))
  })

  it('r8d2722Level / isR8D2722 一致', () => {
    for (const key of Object.keys(R8D2722)) expect(r8d2722Level(key)).toBe(r8d2722Of(key)!.level)
    const hit = Object.keys(R8D2722).find((k) => r8d2722Level(k) >= 2)!
    expect(isR8D2722(hit)).toBe(true)
    expect(isR8D2722('nope')).toBe(false)
  })

  it('r8d2722Line 含文字', () => {
    const key = Object.keys(R8D2722)[0]
    expect(r8d2722Line(key)).toContain(r8d2722Of(key)!.text)
  })
})
