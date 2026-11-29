import { describe, it, expect } from 'vitest'
import { R8D0634, r8d0634Of, r8d0634Line, r8d0634Level, isR8D0634, r8d0634Ids } from '../shared/social/npcR8d0634'

describe('NPC 乐观韵', () => {
  it('每人都有乐观韵记录', () => {
    for (const key of Object.keys(R8D0634)) {
      const v = r8d0634Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0634Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0634)[0]
    const v = r8d0634Of(key)!
    v.text = '污染'
    expect(r8d0634Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0634Of(bad)).toBeNull()
      expect(r8d0634Line(bad)).toBe('')
      expect(r8d0634Level(bad)).toBe(0)
      expect(isR8D0634(bad)).toBe(false)
    }
  })

  it('r8d0634Ids 与表键一致', () => {
    expect(r8d0634Ids()).toEqual(Object.keys(R8D0634))
  })

  it('r8d0634Level / isR8D0634 一致', () => {
    for (const key of Object.keys(R8D0634)) expect(r8d0634Level(key)).toBe(r8d0634Of(key)!.level)
    const hit = Object.keys(R8D0634).find((k) => r8d0634Level(k) >= 4)!
    expect(isR8D0634(hit)).toBe(true)
    expect(isR8D0634('nope')).toBe(false)
  })

  it('r8d0634Line 含文字', () => {
    const key = Object.keys(R8D0634)[0]
    expect(r8d0634Line(key)).toContain(r8d0634Of(key)!.text)
  })
})
