import { describe, it, expect } from 'vitest'
import { R8D1262, r8d1262Of, r8d1262Line, r8d1262Level, isR8D1262, r8d1262Ids } from '../shared/social/npcR8d1262'

describe('NPC 诙谐意', () => {
  it('每人都有诙谐意记录', () => {
    for (const key of Object.keys(R8D1262)) {
      const v = r8d1262Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1262Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1262)[0]
    const v = r8d1262Of(key)!
    v.text = '污染'
    expect(r8d1262Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1262Of(bad)).toBeNull()
      expect(r8d1262Line(bad)).toBe('')
      expect(r8d1262Level(bad)).toBe(0)
      expect(isR8D1262(bad)).toBe(false)
    }
  })

  it('r8d1262Ids 与表键一致', () => {
    expect(r8d1262Ids()).toEqual(Object.keys(R8D1262))
  })

  it('r8d1262Level / isR8D1262 一致', () => {
    for (const key of Object.keys(R8D1262)) expect(r8d1262Level(key)).toBe(r8d1262Of(key)!.level)
    const hit = Object.keys(R8D1262).find((k) => r8d1262Level(k) >= 2)!
    expect(isR8D1262(hit)).toBe(true)
    expect(isR8D1262('nope')).toBe(false)
  })

  it('r8d1262Line 含文字', () => {
    const key = Object.keys(R8D1262)[0]
    expect(r8d1262Line(key)).toContain(r8d1262Of(key)!.text)
  })
})
