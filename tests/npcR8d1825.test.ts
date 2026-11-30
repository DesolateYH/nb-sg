import { describe, it, expect } from 'vitest'
import { R8D1825, r8d1825Of, r8d1825Line, r8d1825Level, isR8D1825, r8d1825Ids } from '../shared/social/npcR8d1825'

describe('NPC 耐心格', () => {
  it('每人都有耐心格记录', () => {
    for (const key of Object.keys(R8D1825)) {
      const v = r8d1825Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1825Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1825)[0]
    const v = r8d1825Of(key)!
    v.text = '污染'
    expect(r8d1825Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1825Of(bad)).toBeNull()
      expect(r8d1825Line(bad)).toBe('')
      expect(r8d1825Level(bad)).toBe(0)
      expect(isR8D1825(bad)).toBe(false)
    }
  })

  it('r8d1825Ids 与表键一致', () => {
    expect(r8d1825Ids()).toEqual(Object.keys(R8D1825))
  })

  it('r8d1825Level / isR8D1825 一致', () => {
    for (const key of Object.keys(R8D1825)) expect(r8d1825Level(key)).toBe(r8d1825Of(key)!.level)
    const hit = Object.keys(R8D1825).find((k) => r8d1825Level(k) >= 5)!
    expect(isR8D1825(hit)).toBe(true)
    expect(isR8D1825('nope')).toBe(false)
  })

  it('r8d1825Line 含文字', () => {
    const key = Object.keys(R8D1825)[0]
    expect(r8d1825Line(key)).toContain(r8d1825Of(key)!.text)
  })
})
