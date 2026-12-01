import { describe, it, expect } from 'vitest'
import { R8D2751, r8d2751Of, r8d2751Line, r8d2751Level, isR8D2751, r8d2751Ids } from '../shared/social/npcR8d2751'

describe('NPC 正直朗', () => {
  it('每人都有正直朗记录', () => {
    for (const key of Object.keys(R8D2751)) {
      const v = r8d2751Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2751Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2751)[0]
    const v = r8d2751Of(key)!
    v.text = '污染'
    expect(r8d2751Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2751Of(bad)).toBeNull()
      expect(r8d2751Line(bad)).toBe('')
      expect(r8d2751Level(bad)).toBe(0)
      expect(isR8D2751(bad)).toBe(false)
    }
  })

  it('r8d2751Ids 与表键一致', () => {
    expect(r8d2751Ids()).toEqual(Object.keys(R8D2751))
  })

  it('r8d2751Level / isR8D2751 一致', () => {
    for (const key of Object.keys(R8D2751)) expect(r8d2751Level(key)).toBe(r8d2751Of(key)!.level)
    const hit = Object.keys(R8D2751).find((k) => r8d2751Level(k) >= 1)!
    expect(isR8D2751(hit)).toBe(true)
    expect(isR8D2751('nope')).toBe(false)
  })

  it('r8d2751Line 含文字', () => {
    const key = Object.keys(R8D2751)[0]
    expect(r8d2751Line(key)).toContain(r8d2751Of(key)!.text)
  })
})
