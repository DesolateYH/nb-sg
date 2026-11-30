import { describe, it, expect } from 'vitest'
import { R8D1327, r8d1327Of, r8d1327Line, r8d1327Level, isR8D1327, r8d1327Ids } from '../shared/social/npcR8d1327'

describe('NPC 稳重念', () => {
  it('每人都有稳重念记录', () => {
    for (const key of Object.keys(R8D1327)) {
      const v = r8d1327Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1327Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1327)[0]
    const v = r8d1327Of(key)!
    v.text = '污染'
    expect(r8d1327Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1327Of(bad)).toBeNull()
      expect(r8d1327Line(bad)).toBe('')
      expect(r8d1327Level(bad)).toBe(0)
      expect(isR8D1327(bad)).toBe(false)
    }
  })

  it('r8d1327Ids 与表键一致', () => {
    expect(r8d1327Ids()).toEqual(Object.keys(R8D1327))
  })

  it('r8d1327Level / isR8D1327 一致', () => {
    for (const key of Object.keys(R8D1327)) expect(r8d1327Level(key)).toBe(r8d1327Of(key)!.level)
    const hit = Object.keys(R8D1327).find((k) => r8d1327Level(k) >= 2)!
    expect(isR8D1327(hit)).toBe(true)
    expect(isR8D1327('nope')).toBe(false)
  })

  it('r8d1327Line 含文字', () => {
    const key = Object.keys(R8D1327)[0]
    expect(r8d1327Line(key)).toContain(r8d1327Of(key)!.text)
  })
})
