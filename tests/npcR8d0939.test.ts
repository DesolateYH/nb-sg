import { describe, it, expect } from 'vitest'
import { R8D0939, r8d0939Of, r8d0939Line, r8d0939Level, isR8D0939, r8d0939Ids } from '../shared/social/npcR8d0939'

describe('NPC 温和锋', () => {
  it('每人都有温和锋记录', () => {
    for (const key of Object.keys(R8D0939)) {
      const v = r8d0939Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0939Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0939)[0]
    const v = r8d0939Of(key)!
    v.text = '污染'
    expect(r8d0939Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0939Of(bad)).toBeNull()
      expect(r8d0939Line(bad)).toBe('')
      expect(r8d0939Level(bad)).toBe(0)
      expect(isR8D0939(bad)).toBe(false)
    }
  })

  it('r8d0939Ids 与表键一致', () => {
    expect(r8d0939Ids()).toEqual(Object.keys(R8D0939))
  })

  it('r8d0939Level / isR8D0939 一致', () => {
    for (const key of Object.keys(R8D0939)) expect(r8d0939Level(key)).toBe(r8d0939Of(key)!.level)
    const hit = Object.keys(R8D0939).find((k) => r8d0939Level(k) >= 4)!
    expect(isR8D0939(hit)).toBe(true)
    expect(isR8D0939('nope')).toBe(false)
  })

  it('r8d0939Line 含文字', () => {
    const key = Object.keys(R8D0939)[0]
    expect(r8d0939Line(key)).toContain(r8d0939Of(key)!.text)
  })
})
