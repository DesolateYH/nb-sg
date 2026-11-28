import { describe, it, expect } from 'vitest'
import { R8D0123, r8d0123Of, r8d0123Line, r8d0123Level, isR8D0123, r8d0123Ids } from '../shared/social/npcR8d0123'

describe('NPC 细致感', () => {
  it('每人都有细致感记录', () => {
    for (const key of Object.keys(R8D0123)) {
      const v = r8d0123Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0123Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0123)[0]
    const v = r8d0123Of(key)!
    v.text = '污染'
    expect(r8d0123Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0123Of(bad)).toBeNull()
      expect(r8d0123Line(bad)).toBe('')
      expect(r8d0123Level(bad)).toBe(0)
      expect(isR8D0123(bad)).toBe(false)
    }
  })

  it('r8d0123Ids 与表键一致', () => {
    expect(r8d0123Ids()).toEqual(Object.keys(R8D0123))
  })

  it('r8d0123Level / isR8D0123 一致', () => {
    for (const key of Object.keys(R8D0123)) expect(r8d0123Level(key)).toBe(r8d0123Of(key)!.level)
    const hit = Object.keys(R8D0123).find((k) => r8d0123Level(k) >= 3)!
    expect(isR8D0123(hit)).toBe(true)
    expect(isR8D0123('nope')).toBe(false)
  })

  it('r8d0123Line 含文字', () => {
    const key = Object.keys(R8D0123)[0]
    expect(r8d0123Line(key)).toContain(r8d0123Of(key)!.text)
  })
})
