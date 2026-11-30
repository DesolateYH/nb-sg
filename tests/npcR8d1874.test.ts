import { describe, it, expect } from 'vitest'
import { R8D1874, r8d1874Of, r8d1874Line, r8d1874Level, isR8D1874, r8d1874Ids } from '../shared/social/npcR8d1874'

describe('NPC 粗犷格', () => {
  it('每人都有粗犷格记录', () => {
    for (const key of Object.keys(R8D1874)) {
      const v = r8d1874Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1874Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1874)[0]
    const v = r8d1874Of(key)!
    v.text = '污染'
    expect(r8d1874Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1874Of(bad)).toBeNull()
      expect(r8d1874Line(bad)).toBe('')
      expect(r8d1874Level(bad)).toBe(0)
      expect(isR8D1874(bad)).toBe(false)
    }
  })

  it('r8d1874Ids 与表键一致', () => {
    expect(r8d1874Ids()).toEqual(Object.keys(R8D1874))
  })

  it('r8d1874Level / isR8D1874 一致', () => {
    for (const key of Object.keys(R8D1874)) expect(r8d1874Level(key)).toBe(r8d1874Of(key)!.level)
    const hit = Object.keys(R8D1874).find((k) => r8d1874Level(k) >= 4)!
    expect(isR8D1874(hit)).toBe(true)
    expect(isR8D1874('nope')).toBe(false)
  })

  it('r8d1874Line 含文字', () => {
    const key = Object.keys(R8D1874)[0]
    expect(r8d1874Line(key)).toContain(r8d1874Of(key)!.text)
  })
})
