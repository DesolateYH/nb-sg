import { describe, it, expect } from 'vitest'
import { R8D1881, r8d1881Of, r8d1881Line, r8d1881Level, isR8D1881, r8d1881Ids } from '../shared/social/npcR8d1881'

describe('NPC 体贴格', () => {
  it('每人都有体贴格记录', () => {
    for (const key of Object.keys(R8D1881)) {
      const v = r8d1881Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1881Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1881)[0]
    const v = r8d1881Of(key)!
    v.text = '污染'
    expect(r8d1881Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1881Of(bad)).toBeNull()
      expect(r8d1881Line(bad)).toBe('')
      expect(r8d1881Level(bad)).toBe(0)
      expect(isR8D1881(bad)).toBe(false)
    }
  })

  it('r8d1881Ids 与表键一致', () => {
    expect(r8d1881Ids()).toEqual(Object.keys(R8D1881))
  })

  it('r8d1881Level / isR8D1881 一致', () => {
    for (const key of Object.keys(R8D1881)) expect(r8d1881Level(key)).toBe(r8d1881Of(key)!.level)
    const hit = Object.keys(R8D1881).find((k) => r8d1881Level(k) >= 1)!
    expect(isR8D1881(hit)).toBe(true)
    expect(isR8D1881('nope')).toBe(false)
  })

  it('r8d1881Line 含文字', () => {
    const key = Object.keys(R8D1881)[0]
    expect(r8d1881Line(key)).toContain(r8d1881Of(key)!.text)
  })
})
