import { describe, it, expect } from 'vitest'
import { R8D0044, r8d0044Of, r8d0044Line, r8d0044Level, isR8D0044, r8d0044Ids } from '../shared/social/npcR8d0044'

describe('NPC 小心度', () => {
  it('每人都有小心度记录', () => {
    for (const key of Object.keys(R8D0044)) {
      const v = r8d0044Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0044Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0044)[0]
    const v = r8d0044Of(key)!
    v.text = '污染'
    expect(r8d0044Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0044Of(bad)).toBeNull()
      expect(r8d0044Line(bad)).toBe('')
      expect(r8d0044Level(bad)).toBe(0)
      expect(isR8D0044(bad)).toBe(false)
    }
  })

  it('r8d0044Ids 与表键一致', () => {
    expect(r8d0044Ids()).toEqual(Object.keys(R8D0044))
  })

  it('r8d0044Level / isR8D0044 一致', () => {
    for (const key of Object.keys(R8D0044)) expect(r8d0044Level(key)).toBe(r8d0044Of(key)!.level)
    const hit = Object.keys(R8D0044).find((k) => r8d0044Level(k) >= 4)!
    expect(isR8D0044(hit)).toBe(true)
    expect(isR8D0044('nope')).toBe(false)
  })

  it('r8d0044Line 含文字', () => {
    const key = Object.keys(R8D0044)[0]
    expect(r8d0044Line(key)).toContain(r8d0044Of(key)!.text)
  })
})
