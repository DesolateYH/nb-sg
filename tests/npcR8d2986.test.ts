import { describe, it, expect } from 'vitest'
import { R8D2986, r8d2986Of, r8d2986Line, r8d2986Level, isR8D2986, r8d2986Ids } from '../shared/social/npcR8d2986'

describe('NPC 节约穆', () => {
  it('每人都有节约穆记录', () => {
    for (const key of Object.keys(R8D2986)) {
      const v = r8d2986Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2986Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2986)[0]
    const v = r8d2986Of(key)!
    v.text = '污染'
    expect(r8d2986Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2986Of(bad)).toBeNull()
      expect(r8d2986Line(bad)).toBe('')
      expect(r8d2986Level(bad)).toBe(0)
      expect(isR8D2986(bad)).toBe(false)
    }
  })

  it('r8d2986Ids 与表键一致', () => {
    expect(r8d2986Ids()).toEqual(Object.keys(R8D2986))
  })

  it('r8d2986Level / isR8D2986 一致', () => {
    for (const key of Object.keys(R8D2986)) expect(r8d2986Level(key)).toBe(r8d2986Of(key)!.level)
    const hit = Object.keys(R8D2986).find((k) => r8d2986Level(k) >= 1)!
    expect(isR8D2986(hit)).toBe(true)
    expect(isR8D2986('nope')).toBe(false)
  })

  it('r8d2986Line 含文字', () => {
    const key = Object.keys(R8D2986)[0]
    expect(r8d2986Line(key)).toContain(r8d2986Of(key)!.text)
  })
})
