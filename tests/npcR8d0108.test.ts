import { describe, it, expect } from 'vitest'
import { R8D0108, r8d0108Of, r8d0108Line, r8d0108Level, isR8D0108, r8d0108Ids } from '../shared/social/npcR8d0108'

describe('NPC 沉稳感', () => {
  it('每人都有沉稳感记录', () => {
    for (const key of Object.keys(R8D0108)) {
      const v = r8d0108Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0108Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0108)[0]
    const v = r8d0108Of(key)!
    v.text = '污染'
    expect(r8d0108Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0108Of(bad)).toBeNull()
      expect(r8d0108Line(bad)).toBe('')
      expect(r8d0108Level(bad)).toBe(0)
      expect(isR8D0108(bad)).toBe(false)
    }
  })

  it('r8d0108Ids 与表键一致', () => {
    expect(r8d0108Ids()).toEqual(Object.keys(R8D0108))
  })

  it('r8d0108Level / isR8D0108 一致', () => {
    for (const key of Object.keys(R8D0108)) expect(r8d0108Level(key)).toBe(r8d0108Of(key)!.level)
    const hit = Object.keys(R8D0108).find((k) => r8d0108Level(k) >= 3)!
    expect(isR8D0108(hit)).toBe(true)
    expect(isR8D0108('nope')).toBe(false)
  })

  it('r8d0108Line 含文字', () => {
    const key = Object.keys(R8D0108)[0]
    expect(r8d0108Line(key)).toContain(r8d0108Of(key)!.text)
  })
})
