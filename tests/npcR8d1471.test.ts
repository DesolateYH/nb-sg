import { describe, it, expect } from 'vitest'
import { R8D1471, r8d1471Of, r8d1471Line, r8d1471Level, isR8D1471, r8d1471Ids } from '../shared/social/npcR8d1471'

describe('NPC 大胆思', () => {
  it('每人都有大胆思记录', () => {
    for (const key of Object.keys(R8D1471)) {
      const v = r8d1471Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1471Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1471)[0]
    const v = r8d1471Of(key)!
    v.text = '污染'
    expect(r8d1471Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1471Of(bad)).toBeNull()
      expect(r8d1471Line(bad)).toBe('')
      expect(r8d1471Level(bad)).toBe(0)
      expect(isR8D1471(bad)).toBe(false)
    }
  })

  it('r8d1471Ids 与表键一致', () => {
    expect(r8d1471Ids()).toEqual(Object.keys(R8D1471))
  })

  it('r8d1471Level / isR8D1471 一致', () => {
    for (const key of Object.keys(R8D1471)) expect(r8d1471Level(key)).toBe(r8d1471Of(key)!.level)
    const hit = Object.keys(R8D1471).find((k) => r8d1471Level(k) >= 1)!
    expect(isR8D1471(hit)).toBe(true)
    expect(isR8D1471('nope')).toBe(false)
  })

  it('r8d1471Line 含文字', () => {
    const key = Object.keys(R8D1471)[0]
    expect(r8d1471Line(key)).toContain(r8d1471Of(key)!.text)
  })
})
