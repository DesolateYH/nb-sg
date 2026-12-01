import { describe, it, expect } from 'vitest'
import { R8D2414, r8d2414Of, r8d2414Line, r8d2414Level, isR8D2414, r8d2414Ids } from '../shared/social/npcR8d2414'

describe('NPC 决绝魄', () => {
  it('每人都有决绝魄记录', () => {
    for (const key of Object.keys(R8D2414)) {
      const v = r8d2414Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2414Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2414)[0]
    const v = r8d2414Of(key)!
    v.text = '污染'
    expect(r8d2414Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2414Of(bad)).toBeNull()
      expect(r8d2414Line(bad)).toBe('')
      expect(r8d2414Level(bad)).toBe(0)
      expect(isR8D2414(bad)).toBe(false)
    }
  })

  it('r8d2414Ids 与表键一致', () => {
    expect(r8d2414Ids()).toEqual(Object.keys(R8D2414))
  })

  it('r8d2414Level / isR8D2414 一致', () => {
    for (const key of Object.keys(R8D2414)) expect(r8d2414Level(key)).toBe(r8d2414Of(key)!.level)
    const hit = Object.keys(R8D2414).find((k) => r8d2414Level(k) >= 4)!
    expect(isR8D2414(hit)).toBe(true)
    expect(isR8D2414('nope')).toBe(false)
  })

  it('r8d2414Line 含文字', () => {
    const key = Object.keys(R8D2414)[0]
    expect(r8d2414Line(key)).toContain(r8d2414Of(key)!.text)
  })
})
