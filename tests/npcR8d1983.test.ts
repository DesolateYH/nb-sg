import { describe, it, expect } from 'vitest'
import { R8D1983, r8d1983Of, r8d1983Line, r8d1983Level, isR8D1983, r8d1983Ids } from '../shared/social/npcR8d1983'

describe('NPC 勤俭怀', () => {
  it('每人都有勤俭怀记录', () => {
    for (const key of Object.keys(R8D1983)) {
      const v = r8d1983Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1983Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1983)[0]
    const v = r8d1983Of(key)!
    v.text = '污染'
    expect(r8d1983Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1983Of(bad)).toBeNull()
      expect(r8d1983Line(bad)).toBe('')
      expect(r8d1983Level(bad)).toBe(0)
      expect(isR8D1983(bad)).toBe(false)
    }
  })

  it('r8d1983Ids 与表键一致', () => {
    expect(r8d1983Ids()).toEqual(Object.keys(R8D1983))
  })

  it('r8d1983Level / isR8D1983 一致', () => {
    for (const key of Object.keys(R8D1983)) expect(r8d1983Level(key)).toBe(r8d1983Of(key)!.level)
    const hit = Object.keys(R8D1983).find((k) => r8d1983Level(k) >= 3)!
    expect(isR8D1983(hit)).toBe(true)
    expect(isR8D1983('nope')).toBe(false)
  })

  it('r8d1983Line 含文字', () => {
    const key = Object.keys(R8D1983)[0]
    expect(r8d1983Line(key)).toContain(r8d1983Of(key)!.text)
  })
})
