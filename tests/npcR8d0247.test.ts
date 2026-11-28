import { describe, it, expect } from 'vitest'
import { R8D0247, r8d0247Of, r8d0247Line, r8d0247Level, isR8D0247, r8d0247Ids } from '../shared/social/npcR8d0247'

describe('NPC 精明性', () => {
  it('每人都有精明性记录', () => {
    for (const key of Object.keys(R8D0247)) {
      const v = r8d0247Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0247Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0247)[0]
    const v = r8d0247Of(key)!
    v.text = '污染'
    expect(r8d0247Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0247Of(bad)).toBeNull()
      expect(r8d0247Line(bad)).toBe('')
      expect(r8d0247Level(bad)).toBe(0)
      expect(isR8D0247(bad)).toBe(false)
    }
  })

  it('r8d0247Ids 与表键一致', () => {
    expect(r8d0247Ids()).toEqual(Object.keys(R8D0247))
  })

  it('r8d0247Level / isR8D0247 一致', () => {
    for (const key of Object.keys(R8D0247)) expect(r8d0247Level(key)).toBe(r8d0247Of(key)!.level)
    const hit = Object.keys(R8D0247).find((k) => r8d0247Level(k) >= 2)!
    expect(isR8D0247(hit)).toBe(true)
    expect(isR8D0247('nope')).toBe(false)
  })

  it('r8d0247Line 含文字', () => {
    const key = Object.keys(R8D0247)[0]
    expect(r8d0247Line(key)).toContain(r8d0247Of(key)!.text)
  })
})
