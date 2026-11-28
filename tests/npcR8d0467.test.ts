import { describe, it, expect } from 'vitest'
import { R8D0467, r8d0467Of, r8d0467Line, r8d0467Level, isR8D0467, r8d0467Ids } from '../shared/social/npcR8d0467'

describe('NPC 自立气', () => {
  it('每人都有自立气记录', () => {
    for (const key of Object.keys(R8D0467)) {
      const v = r8d0467Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0467Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0467)[0]
    const v = r8d0467Of(key)!
    v.text = '污染'
    expect(r8d0467Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0467Of(bad)).toBeNull()
      expect(r8d0467Line(bad)).toBe('')
      expect(r8d0467Level(bad)).toBe(0)
      expect(isR8D0467(bad)).toBe(false)
    }
  })

  it('r8d0467Ids 与表键一致', () => {
    expect(r8d0467Ids()).toEqual(Object.keys(R8D0467))
  })

  it('r8d0467Level / isR8D0467 一致', () => {
    for (const key of Object.keys(R8D0467)) expect(r8d0467Level(key)).toBe(r8d0467Of(key)!.level)
    const hit = Object.keys(R8D0467).find((k) => r8d0467Level(k) >= 2)!
    expect(isR8D0467(hit)).toBe(true)
    expect(isR8D0467('nope')).toBe(false)
  })

  it('r8d0467Line 含文字', () => {
    const key = Object.keys(R8D0467)[0]
    expect(r8d0467Line(key)).toContain(r8d0467Of(key)!.text)
  })
})
