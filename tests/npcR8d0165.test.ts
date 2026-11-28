import { describe, it, expect } from 'vitest'
import { R8D0165, r8d0165Of, r8d0165Line, r8d0165Level, isR8D0165, r8d0165Ids } from '../shared/social/npcR8d0165'

describe('NPC 自信感', () => {
  it('每人都有自信感记录', () => {
    for (const key of Object.keys(R8D0165)) {
      const v = r8d0165Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0165Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0165)[0]
    const v = r8d0165Of(key)!
    v.text = '污染'
    expect(r8d0165Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0165Of(bad)).toBeNull()
      expect(r8d0165Line(bad)).toBe('')
      expect(r8d0165Level(bad)).toBe(0)
      expect(isR8D0165(bad)).toBe(false)
    }
  })

  it('r8d0165Ids 与表键一致', () => {
    expect(r8d0165Ids()).toEqual(Object.keys(R8D0165))
  })

  it('r8d0165Level / isR8D0165 一致', () => {
    for (const key of Object.keys(R8D0165)) expect(r8d0165Level(key)).toBe(r8d0165Of(key)!.level)
    const hit = Object.keys(R8D0165).find((k) => r8d0165Level(k) >= 5)!
    expect(isR8D0165(hit)).toBe(true)
    expect(isR8D0165('nope')).toBe(false)
  })

  it('r8d0165Line 含文字', () => {
    const key = Object.keys(R8D0165)[0]
    expect(r8d0165Line(key)).toContain(r8d0165Of(key)!.text)
  })
})
