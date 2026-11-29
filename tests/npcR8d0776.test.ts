import { describe, it, expect } from 'vitest'
import { R8D0776, r8d0776Of, r8d0776Line, r8d0776Level, isR8D0776, r8d0776Ids } from '../shared/social/npcR8d0776'

describe('NPC 直率骨', () => {
  it('每人都有直率骨记录', () => {
    for (const key of Object.keys(R8D0776)) {
      const v = r8d0776Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0776Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0776)[0]
    const v = r8d0776Of(key)!
    v.text = '污染'
    expect(r8d0776Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0776Of(bad)).toBeNull()
      expect(r8d0776Line(bad)).toBe('')
      expect(r8d0776Level(bad)).toBe(0)
      expect(isR8D0776(bad)).toBe(false)
    }
  })

  it('r8d0776Ids 与表键一致', () => {
    expect(r8d0776Ids()).toEqual(Object.keys(R8D0776))
  })

  it('r8d0776Level / isR8D0776 一致', () => {
    for (const key of Object.keys(R8D0776)) expect(r8d0776Level(key)).toBe(r8d0776Of(key)!.level)
    const hit = Object.keys(R8D0776).find((k) => r8d0776Level(k) >= 1)!
    expect(isR8D0776(hit)).toBe(true)
    expect(isR8D0776('nope')).toBe(false)
  })

  it('r8d0776Line 含文字', () => {
    const key = Object.keys(R8D0776)[0]
    expect(r8d0776Line(key)).toContain(r8d0776Of(key)!.text)
  })
})
