import { describe, it, expect } from 'vitest'
import { R8D0493, r8d0493Of, r8d0493Line, r8d0493Level, isR8D0493, r8d0493Ids } from '../shared/social/npcR8d0493'

describe('NPC 无私气', () => {
  it('每人都有无私气记录', () => {
    for (const key of Object.keys(R8D0493)) {
      const v = r8d0493Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0493Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0493)[0]
    const v = r8d0493Of(key)!
    v.text = '污染'
    expect(r8d0493Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0493Of(bad)).toBeNull()
      expect(r8d0493Line(bad)).toBe('')
      expect(r8d0493Level(bad)).toBe(0)
      expect(isR8D0493(bad)).toBe(false)
    }
  })

  it('r8d0493Ids 与表键一致', () => {
    expect(r8d0493Ids()).toEqual(Object.keys(R8D0493))
  })

  it('r8d0493Level / isR8D0493 一致', () => {
    for (const key of Object.keys(R8D0493)) expect(r8d0493Level(key)).toBe(r8d0493Of(key)!.level)
    const hit = Object.keys(R8D0493).find((k) => r8d0493Level(k) >= 3)!
    expect(isR8D0493(hit)).toBe(true)
    expect(isR8D0493('nope')).toBe(false)
  })

  it('r8d0493Line 含文字', () => {
    const key = Object.keys(R8D0493)[0]
    expect(r8d0493Line(key)).toContain(r8d0493Of(key)!.text)
  })
})
