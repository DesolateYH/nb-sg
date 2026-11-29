import { describe, it, expect } from 'vitest'
import { R8D0978, r8d0978Of, r8d0978Line, r8d0978Level, isR8D0978, r8d0978Ids } from '../shared/social/npcR8d0978'

describe('NPC 真诚锋', () => {
  it('每人都有真诚锋记录', () => {
    for (const key of Object.keys(R8D0978)) {
      const v = r8d0978Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0978Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0978)[0]
    const v = r8d0978Of(key)!
    v.text = '污染'
    expect(r8d0978Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0978Of(bad)).toBeNull()
      expect(r8d0978Line(bad)).toBe('')
      expect(r8d0978Level(bad)).toBe(0)
      expect(isR8D0978(bad)).toBe(false)
    }
  })

  it('r8d0978Ids 与表键一致', () => {
    expect(r8d0978Ids()).toEqual(Object.keys(R8D0978))
  })

  it('r8d0978Level / isR8D0978 一致', () => {
    for (const key of Object.keys(R8D0978)) expect(r8d0978Level(key)).toBe(r8d0978Of(key)!.level)
    const hit = Object.keys(R8D0978).find((k) => r8d0978Level(k) >= 3)!
    expect(isR8D0978(hit)).toBe(true)
    expect(isR8D0978('nope')).toBe(false)
  })

  it('r8d0978Line 含文字', () => {
    const key = Object.keys(R8D0978)[0]
    expect(r8d0978Line(key)).toContain(r8d0978Of(key)!.text)
  })
})
