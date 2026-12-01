import { describe, it, expect } from 'vitest'
import { R8D2669, r8d2669Of, r8d2669Line, r8d2669Level, isR8D2669, r8d2669Ids } from '../shared/social/npcR8d2669'

describe('NPC 英勇韧', () => {
  it('每人都有英勇韧记录', () => {
    for (const key of Object.keys(R8D2669)) {
      const v = r8d2669Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2669Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2669)[0]
    const v = r8d2669Of(key)!
    v.text = '污染'
    expect(r8d2669Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2669Of(bad)).toBeNull()
      expect(r8d2669Line(bad)).toBe('')
      expect(r8d2669Level(bad)).toBe(0)
      expect(isR8D2669(bad)).toBe(false)
    }
  })

  it('r8d2669Ids 与表键一致', () => {
    expect(r8d2669Ids()).toEqual(Object.keys(R8D2669))
  })

  it('r8d2669Level / isR8D2669 一致', () => {
    for (const key of Object.keys(R8D2669)) expect(r8d2669Level(key)).toBe(r8d2669Of(key)!.level)
    const hit = Object.keys(R8D2669).find((k) => r8d2669Level(k) >= 4)!
    expect(isR8D2669(hit)).toBe(true)
    expect(isR8D2669('nope')).toBe(false)
  })

  it('r8d2669Line 含文字', () => {
    const key = Object.keys(R8D2669)[0]
    expect(r8d2669Line(key)).toContain(r8d2669Of(key)!.text)
  })
})
