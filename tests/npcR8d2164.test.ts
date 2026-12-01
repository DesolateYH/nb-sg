import { describe, it, expect } from 'vitest'
import { R8D2164, r8d2164Of, r8d2164Line, r8d2164Level, isR8D2164, r8d2164Ids } from '../shared/social/npcR8d2164'

describe('NPC 滑稽姿', () => {
  it('每人都有滑稽姿记录', () => {
    for (const key of Object.keys(R8D2164)) {
      const v = r8d2164Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2164Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2164)[0]
    const v = r8d2164Of(key)!
    v.text = '污染'
    expect(r8d2164Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2164Of(bad)).toBeNull()
      expect(r8d2164Line(bad)).toBe('')
      expect(r8d2164Level(bad)).toBe(0)
      expect(isR8D2164(bad)).toBe(false)
    }
  })

  it('r8d2164Ids 与表键一致', () => {
    expect(r8d2164Ids()).toEqual(Object.keys(R8D2164))
  })

  it('r8d2164Level / isR8D2164 一致', () => {
    for (const key of Object.keys(R8D2164)) expect(r8d2164Level(key)).toBe(r8d2164Of(key)!.level)
    const hit = Object.keys(R8D2164).find((k) => r8d2164Level(k) >= 4)!
    expect(isR8D2164(hit)).toBe(true)
    expect(isR8D2164('nope')).toBe(false)
  })

  it('r8d2164Line 含文字', () => {
    const key = Object.keys(R8D2164)[0]
    expect(r8d2164Line(key)).toContain(r8d2164Of(key)!.text)
  })
})
