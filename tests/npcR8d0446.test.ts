import { describe, it, expect } from 'vitest'
import { R8D0446, r8d0446Of, r8d0446Line, r8d0446Level, isR8D0446, r8d0446Ids } from '../shared/social/npcR8d0446'

describe('NPC 机警气', () => {
  it('每人都有机警气记录', () => {
    for (const key of Object.keys(R8D0446)) {
      const v = r8d0446Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0446Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0446)[0]
    const v = r8d0446Of(key)!
    v.text = '污染'
    expect(r8d0446Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0446Of(bad)).toBeNull()
      expect(r8d0446Line(bad)).toBe('')
      expect(r8d0446Level(bad)).toBe(0)
      expect(isR8D0446(bad)).toBe(false)
    }
  })

  it('r8d0446Ids 与表键一致', () => {
    expect(r8d0446Ids()).toEqual(Object.keys(R8D0446))
  })

  it('r8d0446Level / isR8D0446 一致', () => {
    for (const key of Object.keys(R8D0446)) expect(r8d0446Level(key)).toBe(r8d0446Of(key)!.level)
    const hit = Object.keys(R8D0446).find((k) => r8d0446Level(k) >= 1)!
    expect(isR8D0446(hit)).toBe(true)
    expect(isR8D0446('nope')).toBe(false)
  })

  it('r8d0446Line 含文字', () => {
    const key = Object.keys(R8D0446)[0]
    expect(r8d0446Line(key)).toContain(r8d0446Of(key)!.text)
  })
})
