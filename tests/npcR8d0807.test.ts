import { describe, it, expect } from 'vitest'
import { R8D0807, r8d0807Of, r8d0807Line, r8d0807Level, isR8D0807, r8d0807Ids } from '../shared/social/npcR8d0807'

describe('NPC 坚毅胆', () => {
  it('每人都有坚毅胆记录', () => {
    for (const key of Object.keys(R8D0807)) {
      const v = r8d0807Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0807Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0807)[0]
    const v = r8d0807Of(key)!
    v.text = '污染'
    expect(r8d0807Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0807Of(bad)).toBeNull()
      expect(r8d0807Line(bad)).toBe('')
      expect(r8d0807Level(bad)).toBe(0)
      expect(isR8D0807(bad)).toBe(false)
    }
  })

  it('r8d0807Ids 与表键一致', () => {
    expect(r8d0807Ids()).toEqual(Object.keys(R8D0807))
  })

  it('r8d0807Level / isR8D0807 一致', () => {
    for (const key of Object.keys(R8D0807)) expect(r8d0807Level(key)).toBe(r8d0807Of(key)!.level)
    const hit = Object.keys(R8D0807).find((k) => r8d0807Level(k) >= 2)!
    expect(isR8D0807(hit)).toBe(true)
    expect(isR8D0807('nope')).toBe(false)
  })

  it('r8d0807Line 含文字', () => {
    const key = Object.keys(R8D0807)[0]
    expect(r8d0807Line(key)).toContain(r8d0807Of(key)!.text)
  })
})
