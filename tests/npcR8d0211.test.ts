import { describe, it, expect } from 'vitest'
import { R8D0211, r8d0211Of, r8d0211Line, r8d0211Level, isR8D0211, r8d0211Ids } from '../shared/social/npcR8d0211'

describe('NPC 从容性', () => {
  it('每人都有从容性记录', () => {
    for (const key of Object.keys(R8D0211)) {
      const v = r8d0211Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0211Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0211)[0]
    const v = r8d0211Of(key)!
    v.text = '污染'
    expect(r8d0211Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0211Of(bad)).toBeNull()
      expect(r8d0211Line(bad)).toBe('')
      expect(r8d0211Level(bad)).toBe(0)
      expect(isR8D0211(bad)).toBe(false)
    }
  })

  it('r8d0211Ids 与表键一致', () => {
    expect(r8d0211Ids()).toEqual(Object.keys(R8D0211))
  })

  it('r8d0211Level / isR8D0211 一致', () => {
    for (const key of Object.keys(R8D0211)) expect(r8d0211Level(key)).toBe(r8d0211Of(key)!.level)
    const hit = Object.keys(R8D0211).find((k) => r8d0211Level(k) >= 1)!
    expect(isR8D0211(hit)).toBe(true)
    expect(isR8D0211('nope')).toBe(false)
  })

  it('r8d0211Line 含文字', () => {
    const key = Object.keys(R8D0211)[0]
    expect(r8d0211Line(key)).toContain(r8d0211Of(key)!.text)
  })
})
