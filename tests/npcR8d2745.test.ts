import { describe, it, expect } from 'vitest'
import { R8D2745, r8d2745Of, r8d2745Line, r8d2745Level, isR8D2745, r8d2745Ids } from '../shared/social/npcR8d2745'

describe('NPC 警觉朗', () => {
  it('每人都有警觉朗记录', () => {
    for (const key of Object.keys(R8D2745)) {
      const v = r8d2745Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2745Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2745)[0]
    const v = r8d2745Of(key)!
    v.text = '污染'
    expect(r8d2745Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2745Of(bad)).toBeNull()
      expect(r8d2745Line(bad)).toBe('')
      expect(r8d2745Level(bad)).toBe(0)
      expect(isR8D2745(bad)).toBe(false)
    }
  })

  it('r8d2745Ids 与表键一致', () => {
    expect(r8d2745Ids()).toEqual(Object.keys(R8D2745))
  })

  it('r8d2745Level / isR8D2745 一致', () => {
    for (const key of Object.keys(R8D2745)) expect(r8d2745Level(key)).toBe(r8d2745Of(key)!.level)
    const hit = Object.keys(R8D2745).find((k) => r8d2745Level(k) >= 5)!
    expect(isR8D2745(hit)).toBe(true)
    expect(isR8D2745('nope')).toBe(false)
  })

  it('r8d2745Line 含文字', () => {
    const key = Object.keys(R8D2745)[0]
    expect(r8d2745Line(key)).toContain(r8d2745Of(key)!.text)
  })
})
