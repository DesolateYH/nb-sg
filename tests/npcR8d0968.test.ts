import { describe, it, expect } from 'vitest'
import { R8D0968, r8d0968Of, r8d0968Line, r8d0968Level, isR8D0968, r8d0968Ids } from '../shared/social/npcR8d0968'

describe('NPC 勇猛锋', () => {
  it('每人都有勇猛锋记录', () => {
    for (const key of Object.keys(R8D0968)) {
      const v = r8d0968Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0968Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0968)[0]
    const v = r8d0968Of(key)!
    v.text = '污染'
    expect(r8d0968Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0968Of(bad)).toBeNull()
      expect(r8d0968Line(bad)).toBe('')
      expect(r8d0968Level(bad)).toBe(0)
      expect(isR8D0968(bad)).toBe(false)
    }
  })

  it('r8d0968Ids 与表键一致', () => {
    expect(r8d0968Ids()).toEqual(Object.keys(R8D0968))
  })

  it('r8d0968Level / isR8D0968 一致', () => {
    for (const key of Object.keys(R8D0968)) expect(r8d0968Level(key)).toBe(r8d0968Of(key)!.level)
    const hit = Object.keys(R8D0968).find((k) => r8d0968Level(k) >= 3)!
    expect(isR8D0968(hit)).toBe(true)
    expect(isR8D0968('nope')).toBe(false)
  })

  it('r8d0968Line 含文字', () => {
    const key = Object.keys(R8D0968)[0]
    expect(r8d0968Line(key)).toContain(r8d0968Of(key)!.text)
  })
})
