import { describe, it, expect } from 'vitest'
import { R8D0637, r8d0637Of, r8d0637Line, r8d0637Level, isR8D0637, r8d0637Ids } from '../shared/social/npcR8d0637'

describe('NPC 宽容韵', () => {
  it('每人都有宽容韵记录', () => {
    for (const key of Object.keys(R8D0637)) {
      const v = r8d0637Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0637Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0637)[0]
    const v = r8d0637Of(key)!
    v.text = '污染'
    expect(r8d0637Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0637Of(bad)).toBeNull()
      expect(r8d0637Line(bad)).toBe('')
      expect(r8d0637Level(bad)).toBe(0)
      expect(isR8D0637(bad)).toBe(false)
    }
  })

  it('r8d0637Ids 与表键一致', () => {
    expect(r8d0637Ids()).toEqual(Object.keys(R8D0637))
  })

  it('r8d0637Level / isR8D0637 一致', () => {
    for (const key of Object.keys(R8D0637)) expect(r8d0637Level(key)).toBe(r8d0637Of(key)!.level)
    const hit = Object.keys(R8D0637).find((k) => r8d0637Level(k) >= 2)!
    expect(isR8D0637(hit)).toBe(true)
    expect(isR8D0637('nope')).toBe(false)
  })

  it('r8d0637Line 含文字', () => {
    const key = Object.keys(R8D0637)[0]
    expect(r8d0637Line(key)).toContain(r8d0637Of(key)!.text)
  })
})
