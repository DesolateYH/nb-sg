import { describe, it, expect } from 'vitest'
import { R8D1108, r8d1108Of, r8d1108Line, r8d1108Level, isR8D1108, r8d1108Ids } from '../shared/social/npcR8d1108'

describe('NPC 沉稳情', () => {
  it('每人都有沉稳情记录', () => {
    for (const key of Object.keys(R8D1108)) {
      const v = r8d1108Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1108Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1108)[0]
    const v = r8d1108Of(key)!
    v.text = '污染'
    expect(r8d1108Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1108Of(bad)).toBeNull()
      expect(r8d1108Line(bad)).toBe('')
      expect(r8d1108Level(bad)).toBe(0)
      expect(isR8D1108(bad)).toBe(false)
    }
  })

  it('r8d1108Ids 与表键一致', () => {
    expect(r8d1108Ids()).toEqual(Object.keys(R8D1108))
  })

  it('r8d1108Level / isR8D1108 一致', () => {
    for (const key of Object.keys(R8D1108)) expect(r8d1108Level(key)).toBe(r8d1108Of(key)!.level)
    const hit = Object.keys(R8D1108).find((k) => r8d1108Level(k) >= 3)!
    expect(isR8D1108(hit)).toBe(true)
    expect(isR8D1108('nope')).toBe(false)
  })

  it('r8d1108Line 含文字', () => {
    const key = Object.keys(R8D1108)[0]
    expect(r8d1108Line(key)).toContain(r8d1108Of(key)!.text)
  })
})
