import { describe, it, expect } from 'vitest'
import { R8D0789, r8d0789Of, r8d0789Line, r8d0789Level, isR8D0789, r8d0789Ids } from '../shared/social/npcR8d0789'

describe('NPC 守信骨', () => {
  it('每人都有守信骨记录', () => {
    for (const key of Object.keys(R8D0789)) {
      const v = r8d0789Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0789Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0789)[0]
    const v = r8d0789Of(key)!
    v.text = '污染'
    expect(r8d0789Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0789Of(bad)).toBeNull()
      expect(r8d0789Line(bad)).toBe('')
      expect(r8d0789Level(bad)).toBe(0)
      expect(isR8D0789(bad)).toBe(false)
    }
  })

  it('r8d0789Ids 与表键一致', () => {
    expect(r8d0789Ids()).toEqual(Object.keys(R8D0789))
  })

  it('r8d0789Level / isR8D0789 一致', () => {
    for (const key of Object.keys(R8D0789)) expect(r8d0789Level(key)).toBe(r8d0789Of(key)!.level)
    const hit = Object.keys(R8D0789).find((k) => r8d0789Level(k) >= 4)!
    expect(isR8D0789(hit)).toBe(true)
    expect(isR8D0789('nope')).toBe(false)
  })

  it('r8d0789Line 含文字', () => {
    const key = Object.keys(R8D0789)[0]
    expect(r8d0789Line(key)).toContain(r8d0789Of(key)!.text)
  })
})
