import { describe, it, expect } from 'vitest'
import { R8D2968, r8d2968Of, r8d2968Line, r8d2968Level, isR8D2968, r8d2968Ids } from '../shared/social/npcR8d2968'

describe('NPC 勇猛穆', () => {
  it('每人都有勇猛穆记录', () => {
    for (const key of Object.keys(R8D2968)) {
      const v = r8d2968Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2968Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2968)[0]
    const v = r8d2968Of(key)!
    v.text = '污染'
    expect(r8d2968Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2968Of(bad)).toBeNull()
      expect(r8d2968Line(bad)).toBe('')
      expect(r8d2968Level(bad)).toBe(0)
      expect(isR8D2968(bad)).toBe(false)
    }
  })

  it('r8d2968Ids 与表键一致', () => {
    expect(r8d2968Ids()).toEqual(Object.keys(R8D2968))
  })

  it('r8d2968Level / isR8D2968 一致', () => {
    for (const key of Object.keys(R8D2968)) expect(r8d2968Level(key)).toBe(r8d2968Of(key)!.level)
    const hit = Object.keys(R8D2968).find((k) => r8d2968Level(k) >= 3)!
    expect(isR8D2968(hit)).toBe(true)
    expect(isR8D2968('nope')).toBe(false)
  })

  it('r8d2968Line 含文字', () => {
    const key = Object.keys(R8D2968)[0]
    expect(r8d2968Line(key)).toContain(r8d2968Of(key)!.text)
  })
})
