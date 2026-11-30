import { describe, it, expect } from 'vitest'
import { R8D1514, r8d1514Of, r8d1514Line, r8d1514Level, isR8D1514, r8d1514Ids } from '../shared/social/npcR8d1514'

describe('NPC 决绝见', () => {
  it('每人都有决绝见记录', () => {
    for (const key of Object.keys(R8D1514)) {
      const v = r8d1514Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1514Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1514)[0]
    const v = r8d1514Of(key)!
    v.text = '污染'
    expect(r8d1514Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1514Of(bad)).toBeNull()
      expect(r8d1514Line(bad)).toBe('')
      expect(r8d1514Level(bad)).toBe(0)
      expect(isR8D1514(bad)).toBe(false)
    }
  })

  it('r8d1514Ids 与表键一致', () => {
    expect(r8d1514Ids()).toEqual(Object.keys(R8D1514))
  })

  it('r8d1514Level / isR8D1514 一致', () => {
    for (const key of Object.keys(R8D1514)) expect(r8d1514Level(key)).toBe(r8d1514Of(key)!.level)
    const hit = Object.keys(R8D1514).find((k) => r8d1514Level(k) >= 4)!
    expect(isR8D1514(hit)).toBe(true)
    expect(isR8D1514('nope')).toBe(false)
  })

  it('r8d1514Line 含文字', () => {
    const key = Object.keys(R8D1514)[0]
    expect(r8d1514Line(key)).toContain(r8d1514Of(key)!.text)
  })
})
