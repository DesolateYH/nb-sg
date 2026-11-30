import { describe, it, expect } from 'vitest'
import { R8D1974, r8d1974Of, r8d1974Line, r8d1974Level, isR8D1974, r8d1974Ids } from '../shared/social/npcR8d1974'

describe('NPC 粗犷怀', () => {
  it('每人都有粗犷怀记录', () => {
    for (const key of Object.keys(R8D1974)) {
      const v = r8d1974Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1974Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1974)[0]
    const v = r8d1974Of(key)!
    v.text = '污染'
    expect(r8d1974Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1974Of(bad)).toBeNull()
      expect(r8d1974Line(bad)).toBe('')
      expect(r8d1974Level(bad)).toBe(0)
      expect(isR8D1974(bad)).toBe(false)
    }
  })

  it('r8d1974Ids 与表键一致', () => {
    expect(r8d1974Ids()).toEqual(Object.keys(R8D1974))
  })

  it('r8d1974Level / isR8D1974 一致', () => {
    for (const key of Object.keys(R8D1974)) expect(r8d1974Level(key)).toBe(r8d1974Of(key)!.level)
    const hit = Object.keys(R8D1974).find((k) => r8d1974Level(k) >= 4)!
    expect(isR8D1974(hit)).toBe(true)
    expect(isR8D1974('nope')).toBe(false)
  })

  it('r8d1974Line 含文字', () => {
    const key = Object.keys(R8D1974)[0]
    expect(r8d1974Line(key)).toContain(r8d1974Of(key)!.text)
  })
})
