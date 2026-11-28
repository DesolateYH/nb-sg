import { describe, it, expect } from 'vitest'
import { R8D0269, r8d0269Of, r8d0269Line, r8d0269Level, isR8D0269, r8d0269Ids } from '../shared/social/npcR8d0269'

describe('NPC 英勇性', () => {
  it('每人都有英勇性记录', () => {
    for (const key of Object.keys(R8D0269)) {
      const v = r8d0269Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0269Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0269)[0]
    const v = r8d0269Of(key)!
    v.text = '污染'
    expect(r8d0269Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0269Of(bad)).toBeNull()
      expect(r8d0269Line(bad)).toBe('')
      expect(r8d0269Level(bad)).toBe(0)
      expect(isR8D0269(bad)).toBe(false)
    }
  })

  it('r8d0269Ids 与表键一致', () => {
    expect(r8d0269Ids()).toEqual(Object.keys(R8D0269))
  })

  it('r8d0269Level / isR8D0269 一致', () => {
    for (const key of Object.keys(R8D0269)) expect(r8d0269Level(key)).toBe(r8d0269Of(key)!.level)
    const hit = Object.keys(R8D0269).find((k) => r8d0269Level(k) >= 4)!
    expect(isR8D0269(hit)).toBe(true)
    expect(isR8D0269('nope')).toBe(false)
  })

  it('r8d0269Line 含文字', () => {
    const key = Object.keys(R8D0269)[0]
    expect(r8d0269Line(key)).toContain(r8d0269Of(key)!.text)
  })
})
