import { describe, it, expect } from 'vitest'
import { R8D1069, r8d1069Of, r8d1069Line, r8d1069Level, isR8D1069, r8d1069Ids } from '../shared/social/npcR8d1069'

describe('NPC 英勇志', () => {
  it('每人都有英勇志记录', () => {
    for (const key of Object.keys(R8D1069)) {
      const v = r8d1069Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1069Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1069)[0]
    const v = r8d1069Of(key)!
    v.text = '污染'
    expect(r8d1069Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1069Of(bad)).toBeNull()
      expect(r8d1069Line(bad)).toBe('')
      expect(r8d1069Level(bad)).toBe(0)
      expect(isR8D1069(bad)).toBe(false)
    }
  })

  it('r8d1069Ids 与表键一致', () => {
    expect(r8d1069Ids()).toEqual(Object.keys(R8D1069))
  })

  it('r8d1069Level / isR8D1069 一致', () => {
    for (const key of Object.keys(R8D1069)) expect(r8d1069Level(key)).toBe(r8d1069Of(key)!.level)
    const hit = Object.keys(R8D1069).find((k) => r8d1069Level(k) >= 4)!
    expect(isR8D1069(hit)).toBe(true)
    expect(isR8D1069('nope')).toBe(false)
  })

  it('r8d1069Line 含文字', () => {
    const key = Object.keys(R8D1069)[0]
    expect(r8d1069Line(key)).toContain(r8d1069Of(key)!.text)
  })
})
