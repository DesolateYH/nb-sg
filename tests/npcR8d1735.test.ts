import { describe, it, expect } from 'vitest'
import { R8D1735, r8d1735Of, r8d1735Line, r8d1735Level, isR8D1735, r8d1735Ids } from '../shared/social/npcR8d1735'

describe('NPC 豁达品', () => {
  it('每人都有豁达品记录', () => {
    for (const key of Object.keys(R8D1735)) {
      const v = r8d1735Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1735Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1735)[0]
    const v = r8d1735Of(key)!
    v.text = '污染'
    expect(r8d1735Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1735Of(bad)).toBeNull()
      expect(r8d1735Line(bad)).toBe('')
      expect(r8d1735Level(bad)).toBe(0)
      expect(isR8D1735(bad)).toBe(false)
    }
  })

  it('r8d1735Ids 与表键一致', () => {
    expect(r8d1735Ids()).toEqual(Object.keys(R8D1735))
  })

  it('r8d1735Level / isR8D1735 一致', () => {
    for (const key of Object.keys(R8D1735)) expect(r8d1735Level(key)).toBe(r8d1735Of(key)!.level)
    const hit = Object.keys(R8D1735).find((k) => r8d1735Level(k) >= 5)!
    expect(isR8D1735(hit)).toBe(true)
    expect(isR8D1735('nope')).toBe(false)
  })

  it('r8d1735Line 含文字', () => {
    const key = Object.keys(R8D1735)[0]
    expect(r8d1735Line(key)).toContain(r8d1735Of(key)!.text)
  })
})
