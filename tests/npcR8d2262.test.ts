import { describe, it, expect } from 'vitest'
import { R8D2262, r8d2262Of, r8d2262Line, r8d2262Level, isR8D2262, r8d2262Ids } from '../shared/social/npcR8d2262'

describe('NPC 诙谐态', () => {
  it('每人都有诙谐态记录', () => {
    for (const key of Object.keys(R8D2262)) {
      const v = r8d2262Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2262Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2262)[0]
    const v = r8d2262Of(key)!
    v.text = '污染'
    expect(r8d2262Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2262Of(bad)).toBeNull()
      expect(r8d2262Line(bad)).toBe('')
      expect(r8d2262Level(bad)).toBe(0)
      expect(isR8D2262(bad)).toBe(false)
    }
  })

  it('r8d2262Ids 与表键一致', () => {
    expect(r8d2262Ids()).toEqual(Object.keys(R8D2262))
  })

  it('r8d2262Level / isR8D2262 一致', () => {
    for (const key of Object.keys(R8D2262)) expect(r8d2262Level(key)).toBe(r8d2262Of(key)!.level)
    const hit = Object.keys(R8D2262).find((k) => r8d2262Level(k) >= 2)!
    expect(isR8D2262(hit)).toBe(true)
    expect(isR8D2262('nope')).toBe(false)
  })

  it('r8d2262Line 含文字', () => {
    const key = Object.keys(R8D2262)[0]
    expect(r8d2262Line(key)).toContain(r8d2262Of(key)!.text)
  })
})
