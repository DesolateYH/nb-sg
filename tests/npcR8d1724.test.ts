import { describe, it, expect } from 'vitest'
import { R8D1724, r8d1724Of, r8d1724Line, r8d1724Level, isR8D1724, r8d1724Ids } from '../shared/social/npcR8d1724'

describe('NPC 细心品', () => {
  it('每人都有细心品记录', () => {
    for (const key of Object.keys(R8D1724)) {
      const v = r8d1724Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1724Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1724)[0]
    const v = r8d1724Of(key)!
    v.text = '污染'
    expect(r8d1724Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1724Of(bad)).toBeNull()
      expect(r8d1724Line(bad)).toBe('')
      expect(r8d1724Level(bad)).toBe(0)
      expect(isR8D1724(bad)).toBe(false)
    }
  })

  it('r8d1724Ids 与表键一致', () => {
    expect(r8d1724Ids()).toEqual(Object.keys(R8D1724))
  })

  it('r8d1724Level / isR8D1724 一致', () => {
    for (const key of Object.keys(R8D1724)) expect(r8d1724Level(key)).toBe(r8d1724Of(key)!.level)
    const hit = Object.keys(R8D1724).find((k) => r8d1724Level(k) >= 4)!
    expect(isR8D1724(hit)).toBe(true)
    expect(isR8D1724('nope')).toBe(false)
  })

  it('r8d1724Line 含文字', () => {
    const key = Object.keys(R8D1724)[0]
    expect(r8d1724Line(key)).toContain(r8d1724Of(key)!.text)
  })
})
