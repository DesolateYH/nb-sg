import { describe, it, expect } from 'vitest'
import { R8D1177, r8d1177Of, r8d1177Line, r8d1177Level, isR8D1177, r8d1177Ids } from '../shared/social/npcR8d1177'

describe('NPC 坦率情', () => {
  it('每人都有坦率情记录', () => {
    for (const key of Object.keys(R8D1177)) {
      const v = r8d1177Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1177Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1177)[0]
    const v = r8d1177Of(key)!
    v.text = '污染'
    expect(r8d1177Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1177Of(bad)).toBeNull()
      expect(r8d1177Line(bad)).toBe('')
      expect(r8d1177Level(bad)).toBe(0)
      expect(isR8D1177(bad)).toBe(false)
    }
  })

  it('r8d1177Ids 与表键一致', () => {
    expect(r8d1177Ids()).toEqual(Object.keys(R8D1177))
  })

  it('r8d1177Level / isR8D1177 一致', () => {
    for (const key of Object.keys(R8D1177)) expect(r8d1177Level(key)).toBe(r8d1177Of(key)!.level)
    const hit = Object.keys(R8D1177).find((k) => r8d1177Level(k) >= 2)!
    expect(isR8D1177(hit)).toBe(true)
    expect(isR8D1177('nope')).toBe(false)
  })

  it('r8d1177Line 含文字', () => {
    const key = Object.keys(R8D1177)[0]
    expect(r8d1177Line(key)).toContain(r8d1177Of(key)!.text)
  })
})
