import { describe, it, expect } from 'vitest'
import { R8D0164, r8d0164Of, r8d0164Line, r8d0164Level, isR8D0164, r8d0164Ids } from '../shared/social/npcR8d0164'

describe('NPC 滑稽感', () => {
  it('每人都有滑稽感记录', () => {
    for (const key of Object.keys(R8D0164)) {
      const v = r8d0164Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0164Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0164)[0]
    const v = r8d0164Of(key)!
    v.text = '污染'
    expect(r8d0164Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0164Of(bad)).toBeNull()
      expect(r8d0164Line(bad)).toBe('')
      expect(r8d0164Level(bad)).toBe(0)
      expect(isR8D0164(bad)).toBe(false)
    }
  })

  it('r8d0164Ids 与表键一致', () => {
    expect(r8d0164Ids()).toEqual(Object.keys(R8D0164))
  })

  it('r8d0164Level / isR8D0164 一致', () => {
    for (const key of Object.keys(R8D0164)) expect(r8d0164Level(key)).toBe(r8d0164Of(key)!.level)
    const hit = Object.keys(R8D0164).find((k) => r8d0164Level(k) >= 4)!
    expect(isR8D0164(hit)).toBe(true)
    expect(isR8D0164('nope')).toBe(false)
  })

  it('r8d0164Line 含文字', () => {
    const key = Object.keys(R8D0164)[0]
    expect(r8d0164Line(key)).toContain(r8d0164Of(key)!.text)
  })
})
