import { describe, it, expect } from 'vitest'
import { R8D1392, r8d1392Of, r8d1392Line, r8d1392Level, isR8D1392, r8d1392Ids } from '../shared/social/npcR8d1392'

describe('NPC 担当念', () => {
  it('每人都有担当念记录', () => {
    for (const key of Object.keys(R8D1392)) {
      const v = r8d1392Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1392Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1392)[0]
    const v = r8d1392Of(key)!
    v.text = '污染'
    expect(r8d1392Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1392Of(bad)).toBeNull()
      expect(r8d1392Line(bad)).toBe('')
      expect(r8d1392Level(bad)).toBe(0)
      expect(isR8D1392(bad)).toBe(false)
    }
  })

  it('r8d1392Ids 与表键一致', () => {
    expect(r8d1392Ids()).toEqual(Object.keys(R8D1392))
  })

  it('r8d1392Level / isR8D1392 一致', () => {
    for (const key of Object.keys(R8D1392)) expect(r8d1392Level(key)).toBe(r8d1392Of(key)!.level)
    const hit = Object.keys(R8D1392).find((k) => r8d1392Level(k) >= 2)!
    expect(isR8D1392(hit)).toBe(true)
    expect(isR8D1392('nope')).toBe(false)
  })

  it('r8d1392Line 含文字', () => {
    const key = Object.keys(R8D1392)[0]
    expect(r8d1392Line(key)).toContain(r8d1392Of(key)!.text)
  })
})
