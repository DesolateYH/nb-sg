import { describe, it, expect } from 'vitest'
import { R8D0539, r8d0539Of, r8d0539Line, r8d0539Level, isR8D0539, r8d0539Ids } from '../shared/social/npcR8d0539'

describe('NPC 温和神', () => {
  it('每人都有温和神记录', () => {
    for (const key of Object.keys(R8D0539)) {
      const v = r8d0539Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0539Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0539)[0]
    const v = r8d0539Of(key)!
    v.text = '污染'
    expect(r8d0539Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0539Of(bad)).toBeNull()
      expect(r8d0539Line(bad)).toBe('')
      expect(r8d0539Level(bad)).toBe(0)
      expect(isR8D0539(bad)).toBe(false)
    }
  })

  it('r8d0539Ids 与表键一致', () => {
    expect(r8d0539Ids()).toEqual(Object.keys(R8D0539))
  })

  it('r8d0539Level / isR8D0539 一致', () => {
    for (const key of Object.keys(R8D0539)) expect(r8d0539Level(key)).toBe(r8d0539Of(key)!.level)
    const hit = Object.keys(R8D0539).find((k) => r8d0539Level(k) >= 4)!
    expect(isR8D0539(hit)).toBe(true)
    expect(isR8D0539('nope')).toBe(false)
  })

  it('r8d0539Line 含文字', () => {
    const key = Object.keys(R8D0539)[0]
    expect(r8d0539Line(key)).toContain(r8d0539Of(key)!.text)
  })
})
