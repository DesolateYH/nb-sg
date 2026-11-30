import { describe, it, expect } from 'vitest'
import { R8D1164, r8d1164Of, r8d1164Line, r8d1164Level, isR8D1164, r8d1164Ids } from '../shared/social/npcR8d1164'

describe('NPC 滑稽情', () => {
  it('每人都有滑稽情记录', () => {
    for (const key of Object.keys(R8D1164)) {
      const v = r8d1164Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1164Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1164)[0]
    const v = r8d1164Of(key)!
    v.text = '污染'
    expect(r8d1164Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1164Of(bad)).toBeNull()
      expect(r8d1164Line(bad)).toBe('')
      expect(r8d1164Level(bad)).toBe(0)
      expect(isR8D1164(bad)).toBe(false)
    }
  })

  it('r8d1164Ids 与表键一致', () => {
    expect(r8d1164Ids()).toEqual(Object.keys(R8D1164))
  })

  it('r8d1164Level / isR8D1164 一致', () => {
    for (const key of Object.keys(R8D1164)) expect(r8d1164Level(key)).toBe(r8d1164Of(key)!.level)
    const hit = Object.keys(R8D1164).find((k) => r8d1164Level(k) >= 4)!
    expect(isR8D1164(hit)).toBe(true)
    expect(isR8D1164('nope')).toBe(false)
  })

  it('r8d1164Line 含文字', () => {
    const key = Object.keys(R8D1164)[0]
    expect(r8d1164Line(key)).toContain(r8d1164Of(key)!.text)
  })
})
