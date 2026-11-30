import { describe, it, expect } from 'vitest'
import { R8D1372, r8d1372Of, r8d1372Line, r8d1372Level, isR8D1372, r8d1372Ids } from '../shared/social/npcR8d1372'

describe('NPC 豪爽念', () => {
  it('每人都有豪爽念记录', () => {
    for (const key of Object.keys(R8D1372)) {
      const v = r8d1372Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1372Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1372)[0]
    const v = r8d1372Of(key)!
    v.text = '污染'
    expect(r8d1372Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1372Of(bad)).toBeNull()
      expect(r8d1372Line(bad)).toBe('')
      expect(r8d1372Level(bad)).toBe(0)
      expect(isR8D1372(bad)).toBe(false)
    }
  })

  it('r8d1372Ids 与表键一致', () => {
    expect(r8d1372Ids()).toEqual(Object.keys(R8D1372))
  })

  it('r8d1372Level / isR8D1372 一致', () => {
    for (const key of Object.keys(R8D1372)) expect(r8d1372Level(key)).toBe(r8d1372Of(key)!.level)
    const hit = Object.keys(R8D1372).find((k) => r8d1372Level(k) >= 2)!
    expect(isR8D1372(hit)).toBe(true)
    expect(isR8D1372('nope')).toBe(false)
  })

  it('r8d1372Line 含文字', () => {
    const key = Object.keys(R8D1372)[0]
    expect(r8d1372Line(key)).toContain(r8d1372Of(key)!.text)
  })
})
