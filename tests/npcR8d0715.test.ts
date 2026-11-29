import { describe, it, expect } from 'vitest'
import { R8D0715, r8d0715Of, r8d0715Line, r8d0715Level, isR8D0715, r8d0715Ids } from '../shared/social/npcR8d0715'

describe('NPC 刚强骨', () => {
  it('每人都有刚强骨记录', () => {
    for (const key of Object.keys(R8D0715)) {
      const v = r8d0715Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0715Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0715)[0]
    const v = r8d0715Of(key)!
    v.text = '污染'
    expect(r8d0715Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0715Of(bad)).toBeNull()
      expect(r8d0715Line(bad)).toBe('')
      expect(r8d0715Level(bad)).toBe(0)
      expect(isR8D0715(bad)).toBe(false)
    }
  })

  it('r8d0715Ids 与表键一致', () => {
    expect(r8d0715Ids()).toEqual(Object.keys(R8D0715))
  })

  it('r8d0715Level / isR8D0715 一致', () => {
    for (const key of Object.keys(R8D0715)) expect(r8d0715Level(key)).toBe(r8d0715Of(key)!.level)
    const hit = Object.keys(R8D0715).find((k) => r8d0715Level(k) >= 5)!
    expect(isR8D0715(hit)).toBe(true)
    expect(isR8D0715('nope')).toBe(false)
  })

  it('r8d0715Line 含文字', () => {
    const key = Object.keys(R8D0715)[0]
    expect(r8d0715Line(key)).toContain(r8d0715Of(key)!.text)
  })
})
