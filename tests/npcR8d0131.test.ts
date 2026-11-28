import { describe, it, expect } from 'vitest'
import { R8D0131, r8d0131Of, r8d0131Line, r8d0131Level, isR8D0131, r8d0131Ids } from '../shared/social/npcR8d0131'

describe('NPC 热忱感', () => {
  it('每人都有热忱感记录', () => {
    for (const key of Object.keys(R8D0131)) {
      const v = r8d0131Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0131Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0131)[0]
    const v = r8d0131Of(key)!
    v.text = '污染'
    expect(r8d0131Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0131Of(bad)).toBeNull()
      expect(r8d0131Line(bad)).toBe('')
      expect(r8d0131Level(bad)).toBe(0)
      expect(isR8D0131(bad)).toBe(false)
    }
  })

  it('r8d0131Ids 与表键一致', () => {
    expect(r8d0131Ids()).toEqual(Object.keys(R8D0131))
  })

  it('r8d0131Level / isR8D0131 一致', () => {
    for (const key of Object.keys(R8D0131)) expect(r8d0131Level(key)).toBe(r8d0131Of(key)!.level)
    const hit = Object.keys(R8D0131).find((k) => r8d0131Level(k) >= 1)!
    expect(isR8D0131(hit)).toBe(true)
    expect(isR8D0131('nope')).toBe(false)
  })

  it('r8d0131Line 含文字', () => {
    const key = Object.keys(R8D0131)[0]
    expect(r8d0131Line(key)).toContain(r8d0131Of(key)!.text)
  })
})
