import { describe, it, expect } from 'vitest'
import { R8D2123, r8d2123Of, r8d2123Line, r8d2123Level, isR8D2123, r8d2123Ids } from '../shared/social/npcR8d2123'

describe('NPC 细致姿', () => {
  it('每人都有细致姿记录', () => {
    for (const key of Object.keys(R8D2123)) {
      const v = r8d2123Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2123Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2123)[0]
    const v = r8d2123Of(key)!
    v.text = '污染'
    expect(r8d2123Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2123Of(bad)).toBeNull()
      expect(r8d2123Line(bad)).toBe('')
      expect(r8d2123Level(bad)).toBe(0)
      expect(isR8D2123(bad)).toBe(false)
    }
  })

  it('r8d2123Ids 与表键一致', () => {
    expect(r8d2123Ids()).toEqual(Object.keys(R8D2123))
  })

  it('r8d2123Level / isR8D2123 一致', () => {
    for (const key of Object.keys(R8D2123)) expect(r8d2123Level(key)).toBe(r8d2123Of(key)!.level)
    const hit = Object.keys(R8D2123).find((k) => r8d2123Level(k) >= 3)!
    expect(isR8D2123(hit)).toBe(true)
    expect(isR8D2123('nope')).toBe(false)
  })

  it('r8d2123Line 含文字', () => {
    const key = Object.keys(R8D2123)[0]
    expect(r8d2123Line(key)).toContain(r8d2123Of(key)!.text)
  })
})
