import { describe, it, expect } from 'vitest'
import { R8D1722, r8d1722Of, r8d1722Line, r8d1722Level, isR8D1722, r8d1722Ids } from '../shared/social/npcR8d1722'

describe('NPC 严谨品', () => {
  it('每人都有严谨品记录', () => {
    for (const key of Object.keys(R8D1722)) {
      const v = r8d1722Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1722Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1722)[0]
    const v = r8d1722Of(key)!
    v.text = '污染'
    expect(r8d1722Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1722Of(bad)).toBeNull()
      expect(r8d1722Line(bad)).toBe('')
      expect(r8d1722Level(bad)).toBe(0)
      expect(isR8D1722(bad)).toBe(false)
    }
  })

  it('r8d1722Ids 与表键一致', () => {
    expect(r8d1722Ids()).toEqual(Object.keys(R8D1722))
  })

  it('r8d1722Level / isR8D1722 一致', () => {
    for (const key of Object.keys(R8D1722)) expect(r8d1722Level(key)).toBe(r8d1722Of(key)!.level)
    const hit = Object.keys(R8D1722).find((k) => r8d1722Level(k) >= 2)!
    expect(isR8D1722(hit)).toBe(true)
    expect(isR8D1722('nope')).toBe(false)
  })

  it('r8d1722Line 含文字', () => {
    const key = Object.keys(R8D1722)[0]
    expect(r8d1722Line(key)).toContain(r8d1722Of(key)!.text)
  })
})
