import { describe, it, expect } from 'vitest'
import { R8D1807, r8d1807Of, r8d1807Line, r8d1807Level, isR8D1807, r8d1807Ids } from '../shared/social/npcR8d1807'

describe('NPC 坚毅格', () => {
  it('每人都有坚毅格记录', () => {
    for (const key of Object.keys(R8D1807)) {
      const v = r8d1807Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1807Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1807)[0]
    const v = r8d1807Of(key)!
    v.text = '污染'
    expect(r8d1807Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1807Of(bad)).toBeNull()
      expect(r8d1807Line(bad)).toBe('')
      expect(r8d1807Level(bad)).toBe(0)
      expect(isR8D1807(bad)).toBe(false)
    }
  })

  it('r8d1807Ids 与表键一致', () => {
    expect(r8d1807Ids()).toEqual(Object.keys(R8D1807))
  })

  it('r8d1807Level / isR8D1807 一致', () => {
    for (const key of Object.keys(R8D1807)) expect(r8d1807Level(key)).toBe(r8d1807Of(key)!.level)
    const hit = Object.keys(R8D1807).find((k) => r8d1807Level(k) >= 2)!
    expect(isR8D1807(hit)).toBe(true)
    expect(isR8D1807('nope')).toBe(false)
  })

  it('r8d1807Line 含文字', () => {
    const key = Object.keys(R8D1807)[0]
    expect(r8d1807Line(key)).toContain(r8d1807Of(key)!.text)
  })
})
