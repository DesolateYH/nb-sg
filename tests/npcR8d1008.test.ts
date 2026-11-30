import { describe, it, expect } from 'vitest'
import { R8D1008, r8d1008Of, r8d1008Line, r8d1008Level, isR8D1008, r8d1008Ids } from '../shared/social/npcR8d1008'

describe('NPC 沉稳志', () => {
  it('每人都有沉稳志记录', () => {
    for (const key of Object.keys(R8D1008)) {
      const v = r8d1008Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1008Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1008)[0]
    const v = r8d1008Of(key)!
    v.text = '污染'
    expect(r8d1008Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1008Of(bad)).toBeNull()
      expect(r8d1008Line(bad)).toBe('')
      expect(r8d1008Level(bad)).toBe(0)
      expect(isR8D1008(bad)).toBe(false)
    }
  })

  it('r8d1008Ids 与表键一致', () => {
    expect(r8d1008Ids()).toEqual(Object.keys(R8D1008))
  })

  it('r8d1008Level / isR8D1008 一致', () => {
    for (const key of Object.keys(R8D1008)) expect(r8d1008Level(key)).toBe(r8d1008Of(key)!.level)
    const hit = Object.keys(R8D1008).find((k) => r8d1008Level(k) >= 3)!
    expect(isR8D1008(hit)).toBe(true)
    expect(isR8D1008('nope')).toBe(false)
  })

  it('r8d1008Line 含文字', () => {
    const key = Object.keys(R8D1008)[0]
    expect(r8d1008Line(key)).toContain(r8d1008Of(key)!.text)
  })
})
