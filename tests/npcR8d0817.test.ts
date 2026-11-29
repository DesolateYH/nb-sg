import { describe, it, expect } from 'vitest'
import { R8D0817, r8d0817Of, r8d0817Line, r8d0817Level, isR8D0817, r8d0817Ids } from '../shared/social/npcR8d0817'

describe('NPC 执着胆', () => {
  it('每人都有执着胆记录', () => {
    for (const key of Object.keys(R8D0817)) {
      const v = r8d0817Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0817Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0817)[0]
    const v = r8d0817Of(key)!
    v.text = '污染'
    expect(r8d0817Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0817Of(bad)).toBeNull()
      expect(r8d0817Line(bad)).toBe('')
      expect(r8d0817Level(bad)).toBe(0)
      expect(isR8D0817(bad)).toBe(false)
    }
  })

  it('r8d0817Ids 与表键一致', () => {
    expect(r8d0817Ids()).toEqual(Object.keys(R8D0817))
  })

  it('r8d0817Level / isR8D0817 一致', () => {
    for (const key of Object.keys(R8D0817)) expect(r8d0817Level(key)).toBe(r8d0817Of(key)!.level)
    const hit = Object.keys(R8D0817).find((k) => r8d0817Level(k) >= 2)!
    expect(isR8D0817(hit)).toBe(true)
    expect(isR8D0817('nope')).toBe(false)
  })

  it('r8d0817Line 含文字', () => {
    const key = Object.keys(R8D0817)[0]
    expect(r8d0817Line(key)).toContain(r8d0817Of(key)!.text)
  })
})
