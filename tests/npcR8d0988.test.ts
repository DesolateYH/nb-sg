import { describe, it, expect } from 'vitest'
import { R8D0988, r8d0988Of, r8d0988Line, r8d0988Level, isR8D0988, r8d0988Ids } from '../shared/social/npcR8d0988'

describe('NPC 清白锋', () => {
  it('每人都有清白锋记录', () => {
    for (const key of Object.keys(R8D0988)) {
      const v = r8d0988Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0988Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0988)[0]
    const v = r8d0988Of(key)!
    v.text = '污染'
    expect(r8d0988Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0988Of(bad)).toBeNull()
      expect(r8d0988Line(bad)).toBe('')
      expect(r8d0988Level(bad)).toBe(0)
      expect(isR8D0988(bad)).toBe(false)
    }
  })

  it('r8d0988Ids 与表键一致', () => {
    expect(r8d0988Ids()).toEqual(Object.keys(R8D0988))
  })

  it('r8d0988Level / isR8D0988 一致', () => {
    for (const key of Object.keys(R8D0988)) expect(r8d0988Level(key)).toBe(r8d0988Of(key)!.level)
    const hit = Object.keys(R8D0988).find((k) => r8d0988Level(k) >= 3)!
    expect(isR8D0988(hit)).toBe(true)
    expect(isR8D0988('nope')).toBe(false)
  })

  it('r8d0988Line 含文字', () => {
    const key = Object.keys(R8D0988)[0]
    expect(r8d0988Line(key)).toContain(r8d0988Of(key)!.text)
  })
})
