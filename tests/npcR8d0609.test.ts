import { describe, it, expect } from 'vitest'
import { R8D0609, r8d0609Of, r8d0609Line, r8d0609Level, isR8D0609, r8d0609Ids } from '../shared/social/npcR8d0609'

describe('NPC 沉着韵', () => {
  it('每人都有沉着韵记录', () => {
    for (const key of Object.keys(R8D0609)) {
      const v = r8d0609Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0609Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0609)[0]
    const v = r8d0609Of(key)!
    v.text = '污染'
    expect(r8d0609Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0609Of(bad)).toBeNull()
      expect(r8d0609Line(bad)).toBe('')
      expect(r8d0609Level(bad)).toBe(0)
      expect(isR8D0609(bad)).toBe(false)
    }
  })

  it('r8d0609Ids 与表键一致', () => {
    expect(r8d0609Ids()).toEqual(Object.keys(R8D0609))
  })

  it('r8d0609Level / isR8D0609 一致', () => {
    for (const key of Object.keys(R8D0609)) expect(r8d0609Level(key)).toBe(r8d0609Of(key)!.level)
    const hit = Object.keys(R8D0609).find((k) => r8d0609Level(k) >= 4)!
    expect(isR8D0609(hit)).toBe(true)
    expect(isR8D0609('nope')).toBe(false)
  })

  it('r8d0609Line 含文字', () => {
    const key = Object.keys(R8D0609)[0]
    expect(r8d0609Line(key)).toContain(r8d0609Of(key)!.text)
  })
})
