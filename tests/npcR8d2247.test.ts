import { describe, it, expect } from 'vitest'
import { R8D2247, r8d2247Of, r8d2247Line, r8d2247Level, isR8D2247, r8d2247Ids } from '../shared/social/npcR8d2247'

describe('NPC 精明态', () => {
  it('每人都有精明态记录', () => {
    for (const key of Object.keys(R8D2247)) {
      const v = r8d2247Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2247Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2247)[0]
    const v = r8d2247Of(key)!
    v.text = '污染'
    expect(r8d2247Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2247Of(bad)).toBeNull()
      expect(r8d2247Line(bad)).toBe('')
      expect(r8d2247Level(bad)).toBe(0)
      expect(isR8D2247(bad)).toBe(false)
    }
  })

  it('r8d2247Ids 与表键一致', () => {
    expect(r8d2247Ids()).toEqual(Object.keys(R8D2247))
  })

  it('r8d2247Level / isR8D2247 一致', () => {
    for (const key of Object.keys(R8D2247)) expect(r8d2247Level(key)).toBe(r8d2247Of(key)!.level)
    const hit = Object.keys(R8D2247).find((k) => r8d2247Level(k) >= 2)!
    expect(isR8D2247(hit)).toBe(true)
    expect(isR8D2247('nope')).toBe(false)
  })

  it('r8d2247Line 含文字', () => {
    const key = Object.keys(R8D2247)[0]
    expect(r8d2247Line(key)).toContain(r8d2247Of(key)!.text)
  })
})
