import { describe, it, expect } from 'vitest'
import { R8D2269, r8d2269Of, r8d2269Line, r8d2269Level, isR8D2269, r8d2269Ids } from '../shared/social/npcR8d2269'

describe('NPC 英勇态', () => {
  it('每人都有英勇态记录', () => {
    for (const key of Object.keys(R8D2269)) {
      const v = r8d2269Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2269Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2269)[0]
    const v = r8d2269Of(key)!
    v.text = '污染'
    expect(r8d2269Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2269Of(bad)).toBeNull()
      expect(r8d2269Line(bad)).toBe('')
      expect(r8d2269Level(bad)).toBe(0)
      expect(isR8D2269(bad)).toBe(false)
    }
  })

  it('r8d2269Ids 与表键一致', () => {
    expect(r8d2269Ids()).toEqual(Object.keys(R8D2269))
  })

  it('r8d2269Level / isR8D2269 一致', () => {
    for (const key of Object.keys(R8D2269)) expect(r8d2269Level(key)).toBe(r8d2269Of(key)!.level)
    const hit = Object.keys(R8D2269).find((k) => r8d2269Level(k) >= 4)!
    expect(isR8D2269(hit)).toBe(true)
    expect(isR8D2269('nope')).toBe(false)
  })

  it('r8d2269Line 含文字', () => {
    const key = Object.keys(R8D2269)[0]
    expect(r8d2269Line(key)).toContain(r8d2269Of(key)!.text)
  })
})
