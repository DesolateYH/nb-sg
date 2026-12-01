import { describe, it, expect } from 'vitest'
import { R8D2229, r8d2229Of, r8d2229Line, r8d2229Level, isR8D2229, r8d2229Ids } from '../shared/social/npcR8d2229'

describe('NPC 忠厚态', () => {
  it('每人都有忠厚态记录', () => {
    for (const key of Object.keys(R8D2229)) {
      const v = r8d2229Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2229Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2229)[0]
    const v = r8d2229Of(key)!
    v.text = '污染'
    expect(r8d2229Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2229Of(bad)).toBeNull()
      expect(r8d2229Line(bad)).toBe('')
      expect(r8d2229Level(bad)).toBe(0)
      expect(isR8D2229(bad)).toBe(false)
    }
  })

  it('r8d2229Ids 与表键一致', () => {
    expect(r8d2229Ids()).toEqual(Object.keys(R8D2229))
  })

  it('r8d2229Level / isR8D2229 一致', () => {
    for (const key of Object.keys(R8D2229)) expect(r8d2229Level(key)).toBe(r8d2229Of(key)!.level)
    const hit = Object.keys(R8D2229).find((k) => r8d2229Level(k) >= 4)!
    expect(isR8D2229(hit)).toBe(true)
    expect(isR8D2229('nope')).toBe(false)
  })

  it('r8d2229Line 含文字', () => {
    const key = Object.keys(R8D2229)[0]
    expect(r8d2229Line(key)).toContain(r8d2229Of(key)!.text)
  })
})
