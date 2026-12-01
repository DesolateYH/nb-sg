import { describe, it, expect } from 'vitest'
import { R8D2609, r8d2609Of, r8d2609Line, r8d2609Level, isR8D2609, r8d2609Ids } from '../shared/social/npcR8d2609'

describe('NPC 沉着韧', () => {
  it('每人都有沉着韧记录', () => {
    for (const key of Object.keys(R8D2609)) {
      const v = r8d2609Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2609Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2609)[0]
    const v = r8d2609Of(key)!
    v.text = '污染'
    expect(r8d2609Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2609Of(bad)).toBeNull()
      expect(r8d2609Line(bad)).toBe('')
      expect(r8d2609Level(bad)).toBe(0)
      expect(isR8D2609(bad)).toBe(false)
    }
  })

  it('r8d2609Ids 与表键一致', () => {
    expect(r8d2609Ids()).toEqual(Object.keys(R8D2609))
  })

  it('r8d2609Level / isR8D2609 一致', () => {
    for (const key of Object.keys(R8D2609)) expect(r8d2609Level(key)).toBe(r8d2609Of(key)!.level)
    const hit = Object.keys(R8D2609).find((k) => r8d2609Level(k) >= 4)!
    expect(isR8D2609(hit)).toBe(true)
    expect(isR8D2609('nope')).toBe(false)
  })

  it('r8d2609Line 含文字', () => {
    const key = Object.keys(R8D2609)[0]
    expect(r8d2609Line(key)).toContain(r8d2609Of(key)!.text)
  })
})
