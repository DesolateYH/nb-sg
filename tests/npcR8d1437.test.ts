import { describe, it, expect } from 'vitest'
import { R8D1437, r8d1437Of, r8d1437Line, r8d1437Level, isR8D1437, r8d1437Ids } from '../shared/social/npcR8d1437'

describe('NPC 宽容思', () => {
  it('每人都有宽容思记录', () => {
    for (const key of Object.keys(R8D1437)) {
      const v = r8d1437Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1437Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1437)[0]
    const v = r8d1437Of(key)!
    v.text = '污染'
    expect(r8d1437Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1437Of(bad)).toBeNull()
      expect(r8d1437Line(bad)).toBe('')
      expect(r8d1437Level(bad)).toBe(0)
      expect(isR8D1437(bad)).toBe(false)
    }
  })

  it('r8d1437Ids 与表键一致', () => {
    expect(r8d1437Ids()).toEqual(Object.keys(R8D1437))
  })

  it('r8d1437Level / isR8D1437 一致', () => {
    for (const key of Object.keys(R8D1437)) expect(r8d1437Level(key)).toBe(r8d1437Of(key)!.level)
    const hit = Object.keys(R8D1437).find((k) => r8d1437Level(k) >= 2)!
    expect(isR8D1437(hit)).toBe(true)
    expect(isR8D1437('nope')).toBe(false)
  })

  it('r8d1437Line 含文字', () => {
    const key = Object.keys(R8D1437)[0]
    expect(r8d1437Line(key)).toContain(r8d1437Of(key)!.text)
  })
})
