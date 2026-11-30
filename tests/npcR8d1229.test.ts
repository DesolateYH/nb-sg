import { describe, it, expect } from 'vitest'
import { R8D1229, r8d1229Of, r8d1229Line, r8d1229Level, isR8D1229, r8d1229Ids } from '../shared/social/npcR8d1229'

describe('NPC 忠厚意', () => {
  it('每人都有忠厚意记录', () => {
    for (const key of Object.keys(R8D1229)) {
      const v = r8d1229Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1229Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1229)[0]
    const v = r8d1229Of(key)!
    v.text = '污染'
    expect(r8d1229Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1229Of(bad)).toBeNull()
      expect(r8d1229Line(bad)).toBe('')
      expect(r8d1229Level(bad)).toBe(0)
      expect(isR8D1229(bad)).toBe(false)
    }
  })

  it('r8d1229Ids 与表键一致', () => {
    expect(r8d1229Ids()).toEqual(Object.keys(R8D1229))
  })

  it('r8d1229Level / isR8D1229 一致', () => {
    for (const key of Object.keys(R8D1229)) expect(r8d1229Level(key)).toBe(r8d1229Of(key)!.level)
    const hit = Object.keys(R8D1229).find((k) => r8d1229Level(k) >= 4)!
    expect(isR8D1229(hit)).toBe(true)
    expect(isR8D1229('nope')).toBe(false)
  })

  it('r8d1229Line 含文字', () => {
    const key = Object.keys(R8D1229)[0]
    expect(r8d1229Line(key)).toContain(r8d1229Of(key)!.text)
  })
})
