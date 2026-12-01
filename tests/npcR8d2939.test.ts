import { describe, it, expect } from 'vitest'
import { R8D2939, r8d2939Of, r8d2939Line, r8d2939Level, isR8D2939, r8d2939Ids } from '../shared/social/npcR8d2939'

describe('NPC 温和穆', () => {
  it('每人都有温和穆记录', () => {
    for (const key of Object.keys(R8D2939)) {
      const v = r8d2939Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2939Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2939)[0]
    const v = r8d2939Of(key)!
    v.text = '污染'
    expect(r8d2939Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2939Of(bad)).toBeNull()
      expect(r8d2939Line(bad)).toBe('')
      expect(r8d2939Level(bad)).toBe(0)
      expect(isR8D2939(bad)).toBe(false)
    }
  })

  it('r8d2939Ids 与表键一致', () => {
    expect(r8d2939Ids()).toEqual(Object.keys(R8D2939))
  })

  it('r8d2939Level / isR8D2939 一致', () => {
    for (const key of Object.keys(R8D2939)) expect(r8d2939Level(key)).toBe(r8d2939Of(key)!.level)
    const hit = Object.keys(R8D2939).find((k) => r8d2939Level(k) >= 4)!
    expect(isR8D2939(hit)).toBe(true)
    expect(isR8D2939('nope')).toBe(false)
  })

  it('r8d2939Line 含文字', () => {
    const key = Object.keys(R8D2939)[0]
    expect(r8d2939Line(key)).toContain(r8d2939Of(key)!.text)
  })
})
