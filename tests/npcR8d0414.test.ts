import { describe, it, expect } from 'vitest'
import { R8D0414, r8d0414Of, r8d0414Line, r8d0414Level, isR8D0414, r8d0414Ids } from '../shared/social/npcR8d0414'

describe('NPC 决绝气', () => {
  it('每人都有决绝气记录', () => {
    for (const key of Object.keys(R8D0414)) {
      const v = r8d0414Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0414Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0414)[0]
    const v = r8d0414Of(key)!
    v.text = '污染'
    expect(r8d0414Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0414Of(bad)).toBeNull()
      expect(r8d0414Line(bad)).toBe('')
      expect(r8d0414Level(bad)).toBe(0)
      expect(isR8D0414(bad)).toBe(false)
    }
  })

  it('r8d0414Ids 与表键一致', () => {
    expect(r8d0414Ids()).toEqual(Object.keys(R8D0414))
  })

  it('r8d0414Level / isR8D0414 一致', () => {
    for (const key of Object.keys(R8D0414)) expect(r8d0414Level(key)).toBe(r8d0414Of(key)!.level)
    const hit = Object.keys(R8D0414).find((k) => r8d0414Level(k) >= 4)!
    expect(isR8D0414(hit)).toBe(true)
    expect(isR8D0414('nope')).toBe(false)
  })

  it('r8d0414Line 含文字', () => {
    const key = Object.keys(R8D0414)[0]
    expect(r8d0414Line(key)).toContain(r8d0414Of(key)!.text)
  })
})
