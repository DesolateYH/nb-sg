import { describe, it, expect } from 'vitest'
import { R8D0713, r8d0713Of, r8d0713Line, r8d0713Level, isR8D0713, r8d0713Ids } from '../shared/social/npcR8d0713'

describe('NPC 果断骨', () => {
  it('每人都有果断骨记录', () => {
    for (const key of Object.keys(R8D0713)) {
      const v = r8d0713Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0713Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0713)[0]
    const v = r8d0713Of(key)!
    v.text = '污染'
    expect(r8d0713Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0713Of(bad)).toBeNull()
      expect(r8d0713Line(bad)).toBe('')
      expect(r8d0713Level(bad)).toBe(0)
      expect(isR8D0713(bad)).toBe(false)
    }
  })

  it('r8d0713Ids 与表键一致', () => {
    expect(r8d0713Ids()).toEqual(Object.keys(R8D0713))
  })

  it('r8d0713Level / isR8D0713 一致', () => {
    for (const key of Object.keys(R8D0713)) expect(r8d0713Level(key)).toBe(r8d0713Of(key)!.level)
    const hit = Object.keys(R8D0713).find((k) => r8d0713Level(k) >= 3)!
    expect(isR8D0713(hit)).toBe(true)
    expect(isR8D0713('nope')).toBe(false)
  })

  it('r8d0713Line 含文字', () => {
    const key = Object.keys(R8D0713)[0]
    expect(r8d0713Line(key)).toContain(r8d0713Of(key)!.text)
  })
})
