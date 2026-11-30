import { describe, it, expect } from 'vitest'
import { R8D1446, r8d1446Of, r8d1446Line, r8d1446Level, isR8D1446, r8d1446Ids } from '../shared/social/npcR8d1446'

describe('NPC 机警思', () => {
  it('每人都有机警思记录', () => {
    for (const key of Object.keys(R8D1446)) {
      const v = r8d1446Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1446Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1446)[0]
    const v = r8d1446Of(key)!
    v.text = '污染'
    expect(r8d1446Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1446Of(bad)).toBeNull()
      expect(r8d1446Line(bad)).toBe('')
      expect(r8d1446Level(bad)).toBe(0)
      expect(isR8D1446(bad)).toBe(false)
    }
  })

  it('r8d1446Ids 与表键一致', () => {
    expect(r8d1446Ids()).toEqual(Object.keys(R8D1446))
  })

  it('r8d1446Level / isR8D1446 一致', () => {
    for (const key of Object.keys(R8D1446)) expect(r8d1446Level(key)).toBe(r8d1446Of(key)!.level)
    const hit = Object.keys(R8D1446).find((k) => r8d1446Level(k) >= 1)!
    expect(isR8D1446(hit)).toBe(true)
    expect(isR8D1446('nope')).toBe(false)
  })

  it('r8d1446Line 含文字', () => {
    const key = Object.keys(R8D1446)[0]
    expect(r8d1446Line(key)).toContain(r8d1446Of(key)!.text)
  })
})
