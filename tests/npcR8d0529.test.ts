import { describe, it, expect } from 'vitest'
import { R8D0529, r8d0529Of, r8d0529Line, r8d0529Level, isR8D0529, r8d0529Ids } from '../shared/social/npcR8d0529'

describe('NPC 忠厚神', () => {
  it('每人都有忠厚神记录', () => {
    for (const key of Object.keys(R8D0529)) {
      const v = r8d0529Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0529Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0529)[0]
    const v = r8d0529Of(key)!
    v.text = '污染'
    expect(r8d0529Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0529Of(bad)).toBeNull()
      expect(r8d0529Line(bad)).toBe('')
      expect(r8d0529Level(bad)).toBe(0)
      expect(isR8D0529(bad)).toBe(false)
    }
  })

  it('r8d0529Ids 与表键一致', () => {
    expect(r8d0529Ids()).toEqual(Object.keys(R8D0529))
  })

  it('r8d0529Level / isR8D0529 一致', () => {
    for (const key of Object.keys(R8D0529)) expect(r8d0529Level(key)).toBe(r8d0529Of(key)!.level)
    const hit = Object.keys(R8D0529).find((k) => r8d0529Level(k) >= 4)!
    expect(isR8D0529(hit)).toBe(true)
    expect(isR8D0529('nope')).toBe(false)
  })

  it('r8d0529Line 含文字', () => {
    const key = Object.keys(R8D0529)[0]
    expect(r8d0529Line(key)).toContain(r8d0529Of(key)!.text)
  })
})
