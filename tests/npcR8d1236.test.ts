import { describe, it, expect } from 'vitest'
import { R8D1236, r8d1236Of, r8d1236Line, r8d1236Level, isR8D1236, r8d1236Ids } from '../shared/social/npcR8d1236'

describe('NPC 大度意', () => {
  it('每人都有大度意记录', () => {
    for (const key of Object.keys(R8D1236)) {
      const v = r8d1236Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1236Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1236)[0]
    const v = r8d1236Of(key)!
    v.text = '污染'
    expect(r8d1236Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1236Of(bad)).toBeNull()
      expect(r8d1236Line(bad)).toBe('')
      expect(r8d1236Level(bad)).toBe(0)
      expect(isR8D1236(bad)).toBe(false)
    }
  })

  it('r8d1236Ids 与表键一致', () => {
    expect(r8d1236Ids()).toEqual(Object.keys(R8D1236))
  })

  it('r8d1236Level / isR8D1236 一致', () => {
    for (const key of Object.keys(R8D1236)) expect(r8d1236Level(key)).toBe(r8d1236Of(key)!.level)
    const hit = Object.keys(R8D1236).find((k) => r8d1236Level(k) >= 1)!
    expect(isR8D1236(hit)).toBe(true)
    expect(isR8D1236('nope')).toBe(false)
  })

  it('r8d1236Line 含文字', () => {
    const key = Object.keys(R8D1236)[0]
    expect(r8d1236Line(key)).toContain(r8d1236Of(key)!.text)
  })
})
