import { describe, it, expect } from 'vitest'
import { R8D0669, r8d0669Of, r8d0669Line, r8d0669Level, isR8D0669, r8d0669Ids } from '../shared/social/npcR8d0669'

describe('NPC 英勇韵', () => {
  it('每人都有英勇韵记录', () => {
    for (const key of Object.keys(R8D0669)) {
      const v = r8d0669Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0669Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0669)[0]
    const v = r8d0669Of(key)!
    v.text = '污染'
    expect(r8d0669Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0669Of(bad)).toBeNull()
      expect(r8d0669Line(bad)).toBe('')
      expect(r8d0669Level(bad)).toBe(0)
      expect(isR8D0669(bad)).toBe(false)
    }
  })

  it('r8d0669Ids 与表键一致', () => {
    expect(r8d0669Ids()).toEqual(Object.keys(R8D0669))
  })

  it('r8d0669Level / isR8D0669 一致', () => {
    for (const key of Object.keys(R8D0669)) expect(r8d0669Level(key)).toBe(r8d0669Of(key)!.level)
    const hit = Object.keys(R8D0669).find((k) => r8d0669Level(k) >= 4)!
    expect(isR8D0669(hit)).toBe(true)
    expect(isR8D0669('nope')).toBe(false)
  })

  it('r8d0669Line 含文字', () => {
    const key = Object.keys(R8D0669)[0]
    expect(r8d0669Line(key)).toContain(r8d0669Of(key)!.text)
  })
})
