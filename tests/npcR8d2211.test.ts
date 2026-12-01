import { describe, it, expect } from 'vitest'
import { R8D2211, r8d2211Of, r8d2211Line, r8d2211Level, isR8D2211, r8d2211Ids } from '../shared/social/npcR8d2211'

describe('NPC 从容态', () => {
  it('每人都有从容态记录', () => {
    for (const key of Object.keys(R8D2211)) {
      const v = r8d2211Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2211Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2211)[0]
    const v = r8d2211Of(key)!
    v.text = '污染'
    expect(r8d2211Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2211Of(bad)).toBeNull()
      expect(r8d2211Line(bad)).toBe('')
      expect(r8d2211Level(bad)).toBe(0)
      expect(isR8D2211(bad)).toBe(false)
    }
  })

  it('r8d2211Ids 与表键一致', () => {
    expect(r8d2211Ids()).toEqual(Object.keys(R8D2211))
  })

  it('r8d2211Level / isR8D2211 一致', () => {
    for (const key of Object.keys(R8D2211)) expect(r8d2211Level(key)).toBe(r8d2211Of(key)!.level)
    const hit = Object.keys(R8D2211).find((k) => r8d2211Level(k) >= 1)!
    expect(isR8D2211(hit)).toBe(true)
    expect(isR8D2211('nope')).toBe(false)
  })

  it('r8d2211Line 含文字', () => {
    const key = Object.keys(R8D2211)[0]
    expect(r8d2211Line(key)).toContain(r8d2211Of(key)!.text)
  })
})
