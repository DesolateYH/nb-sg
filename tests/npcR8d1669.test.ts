import { describe, it, expect } from 'vitest'
import { R8D1669, r8d1669Of, r8d1669Line, r8d1669Level, isR8D1669, r8d1669Ids } from '../shared/social/npcR8d1669'

describe('NPC 英勇识', () => {
  it('每人都有英勇识记录', () => {
    for (const key of Object.keys(R8D1669)) {
      const v = r8d1669Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1669Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1669)[0]
    const v = r8d1669Of(key)!
    v.text = '污染'
    expect(r8d1669Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1669Of(bad)).toBeNull()
      expect(r8d1669Line(bad)).toBe('')
      expect(r8d1669Level(bad)).toBe(0)
      expect(isR8D1669(bad)).toBe(false)
    }
  })

  it('r8d1669Ids 与表键一致', () => {
    expect(r8d1669Ids()).toEqual(Object.keys(R8D1669))
  })

  it('r8d1669Level / isR8D1669 一致', () => {
    for (const key of Object.keys(R8D1669)) expect(r8d1669Level(key)).toBe(r8d1669Of(key)!.level)
    const hit = Object.keys(R8D1669).find((k) => r8d1669Level(k) >= 4)!
    expect(isR8D1669(hit)).toBe(true)
    expect(isR8D1669('nope')).toBe(false)
  })

  it('r8d1669Line 含文字', () => {
    const key = Object.keys(R8D1669)[0]
    expect(r8d1669Line(key)).toContain(r8d1669Of(key)!.text)
  })
})
