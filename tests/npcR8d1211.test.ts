import { describe, it, expect } from 'vitest'
import { R8D1211, r8d1211Of, r8d1211Line, r8d1211Level, isR8D1211, r8d1211Ids } from '../shared/social/npcR8d1211'

describe('NPC 从容意', () => {
  it('每人都有从容意记录', () => {
    for (const key of Object.keys(R8D1211)) {
      const v = r8d1211Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1211Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1211)[0]
    const v = r8d1211Of(key)!
    v.text = '污染'
    expect(r8d1211Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1211Of(bad)).toBeNull()
      expect(r8d1211Line(bad)).toBe('')
      expect(r8d1211Level(bad)).toBe(0)
      expect(isR8D1211(bad)).toBe(false)
    }
  })

  it('r8d1211Ids 与表键一致', () => {
    expect(r8d1211Ids()).toEqual(Object.keys(R8D1211))
  })

  it('r8d1211Level / isR8D1211 一致', () => {
    for (const key of Object.keys(R8D1211)) expect(r8d1211Level(key)).toBe(r8d1211Of(key)!.level)
    const hit = Object.keys(R8D1211).find((k) => r8d1211Level(k) >= 1)!
    expect(isR8D1211(hit)).toBe(true)
    expect(isR8D1211('nope')).toBe(false)
  })

  it('r8d1211Line 含文字', () => {
    const key = Object.keys(R8D1211)[0]
    expect(r8d1211Line(key)).toContain(r8d1211Of(key)!.text)
  })
})
