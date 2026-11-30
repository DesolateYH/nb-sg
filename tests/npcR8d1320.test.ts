import { describe, it, expect } from 'vitest'
import { R8D1320, r8d1320Of, r8d1320Line, r8d1320Level, isR8D1320, r8d1320Ids } from '../shared/social/npcR8d1320'

describe('NPC 刻苦念', () => {
  it('每人都有刻苦念记录', () => {
    for (const key of Object.keys(R8D1320)) {
      const v = r8d1320Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1320Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1320)[0]
    const v = r8d1320Of(key)!
    v.text = '污染'
    expect(r8d1320Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1320Of(bad)).toBeNull()
      expect(r8d1320Line(bad)).toBe('')
      expect(r8d1320Level(bad)).toBe(0)
      expect(isR8D1320(bad)).toBe(false)
    }
  })

  it('r8d1320Ids 与表键一致', () => {
    expect(r8d1320Ids()).toEqual(Object.keys(R8D1320))
  })

  it('r8d1320Level / isR8D1320 一致', () => {
    for (const key of Object.keys(R8D1320)) expect(r8d1320Level(key)).toBe(r8d1320Of(key)!.level)
    const hit = Object.keys(R8D1320).find((k) => r8d1320Level(k) >= 5)!
    expect(isR8D1320(hit)).toBe(true)
    expect(isR8D1320('nope')).toBe(false)
  })

  it('r8d1320Line 含文字', () => {
    const key = Object.keys(R8D1320)[0]
    expect(r8d1320Line(key)).toContain(r8d1320Of(key)!.text)
  })
})
