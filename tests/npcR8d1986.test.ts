import { describe, it, expect } from 'vitest'
import { R8D1986, r8d1986Of, r8d1986Line, r8d1986Level, isR8D1986, r8d1986Ids } from '../shared/social/npcR8d1986'

describe('NPC 节约怀', () => {
  it('每人都有节约怀记录', () => {
    for (const key of Object.keys(R8D1986)) {
      const v = r8d1986Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1986Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1986)[0]
    const v = r8d1986Of(key)!
    v.text = '污染'
    expect(r8d1986Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1986Of(bad)).toBeNull()
      expect(r8d1986Line(bad)).toBe('')
      expect(r8d1986Level(bad)).toBe(0)
      expect(isR8D1986(bad)).toBe(false)
    }
  })

  it('r8d1986Ids 与表键一致', () => {
    expect(r8d1986Ids()).toEqual(Object.keys(R8D1986))
  })

  it('r8d1986Level / isR8D1986 一致', () => {
    for (const key of Object.keys(R8D1986)) expect(r8d1986Level(key)).toBe(r8d1986Of(key)!.level)
    const hit = Object.keys(R8D1986).find((k) => r8d1986Level(k) >= 1)!
    expect(isR8D1986(hit)).toBe(true)
    expect(isR8D1986('nope')).toBe(false)
  })

  it('r8d1986Line 含文字', () => {
    const key = Object.keys(R8D1986)[0]
    expect(r8d1986Line(key)).toContain(r8d1986Of(key)!.text)
  })
})
