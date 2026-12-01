import { describe, it, expect } from 'vitest'
import { R8D2446, r8d2446Of, r8d2446Line, r8d2446Level, isR8D2446, r8d2446Ids } from '../shared/social/npcR8d2446'

describe('NPC 机警魄', () => {
  it('每人都有机警魄记录', () => {
    for (const key of Object.keys(R8D2446)) {
      const v = r8d2446Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2446Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2446)[0]
    const v = r8d2446Of(key)!
    v.text = '污染'
    expect(r8d2446Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2446Of(bad)).toBeNull()
      expect(r8d2446Line(bad)).toBe('')
      expect(r8d2446Level(bad)).toBe(0)
      expect(isR8D2446(bad)).toBe(false)
    }
  })

  it('r8d2446Ids 与表键一致', () => {
    expect(r8d2446Ids()).toEqual(Object.keys(R8D2446))
  })

  it('r8d2446Level / isR8D2446 一致', () => {
    for (const key of Object.keys(R8D2446)) expect(r8d2446Level(key)).toBe(r8d2446Of(key)!.level)
    const hit = Object.keys(R8D2446).find((k) => r8d2446Level(k) >= 1)!
    expect(isR8D2446(hit)).toBe(true)
    expect(isR8D2446('nope')).toBe(false)
  })

  it('r8d2446Line 含文字', () => {
    const key = Object.keys(R8D2446)[0]
    expect(r8d2446Line(key)).toContain(r8d2446Of(key)!.text)
  })
})
