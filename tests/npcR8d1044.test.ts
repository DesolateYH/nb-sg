import { describe, it, expect } from 'vitest'
import { R8D1044, r8d1044Of, r8d1044Line, r8d1044Level, isR8D1044, r8d1044Ids } from '../shared/social/npcR8d1044'

describe('NPC 小心志', () => {
  it('每人都有小心志记录', () => {
    for (const key of Object.keys(R8D1044)) {
      const v = r8d1044Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1044Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1044)[0]
    const v = r8d1044Of(key)!
    v.text = '污染'
    expect(r8d1044Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1044Of(bad)).toBeNull()
      expect(r8d1044Line(bad)).toBe('')
      expect(r8d1044Level(bad)).toBe(0)
      expect(isR8D1044(bad)).toBe(false)
    }
  })

  it('r8d1044Ids 与表键一致', () => {
    expect(r8d1044Ids()).toEqual(Object.keys(R8D1044))
  })

  it('r8d1044Level / isR8D1044 一致', () => {
    for (const key of Object.keys(R8D1044)) expect(r8d1044Level(key)).toBe(r8d1044Of(key)!.level)
    const hit = Object.keys(R8D1044).find((k) => r8d1044Level(k) >= 4)!
    expect(isR8D1044(hit)).toBe(true)
    expect(isR8D1044('nope')).toBe(false)
  })

  it('r8d1044Line 含文字', () => {
    const key = Object.keys(R8D1044)[0]
    expect(r8d1044Line(key)).toContain(r8d1044Of(key)!.text)
  })
})
