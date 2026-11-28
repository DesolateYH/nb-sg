import { describe, it, expect } from 'vitest'
import { R8D0069, r8d0069Of, r8d0069Line, r8d0069Level, isR8D0069, r8d0069Ids } from '../shared/social/npcR8d0069'

describe('NPC 英勇度', () => {
  it('每人都有英勇度记录', () => {
    for (const key of Object.keys(R8D0069)) {
      const v = r8d0069Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0069Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0069)[0]
    const v = r8d0069Of(key)!
    v.text = '污染'
    expect(r8d0069Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0069Of(bad)).toBeNull()
      expect(r8d0069Line(bad)).toBe('')
      expect(r8d0069Level(bad)).toBe(0)
      expect(isR8D0069(bad)).toBe(false)
    }
  })

  it('r8d0069Ids 与表键一致', () => {
    expect(r8d0069Ids()).toEqual(Object.keys(R8D0069))
  })

  it('r8d0069Level / isR8D0069 一致', () => {
    for (const key of Object.keys(R8D0069)) expect(r8d0069Level(key)).toBe(r8d0069Of(key)!.level)
    const hit = Object.keys(R8D0069).find((k) => r8d0069Level(k) >= 4)!
    expect(isR8D0069(hit)).toBe(true)
    expect(isR8D0069('nope')).toBe(false)
  })

  it('r8d0069Line 含文字', () => {
    const key = Object.keys(R8D0069)[0]
    expect(r8d0069Line(key)).toContain(r8d0069Of(key)!.text)
  })
})
