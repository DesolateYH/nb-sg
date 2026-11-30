import { describe, it, expect } from 'vitest'
import { R8D1882, r8d1882Of, r8d1882Line, r8d1882Level, isR8D1882, r8d1882Ids } from '../shared/social/npcR8d1882'

describe('NPC 周到格', () => {
  it('每人都有周到格记录', () => {
    for (const key of Object.keys(R8D1882)) {
      const v = r8d1882Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1882Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1882)[0]
    const v = r8d1882Of(key)!
    v.text = '污染'
    expect(r8d1882Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1882Of(bad)).toBeNull()
      expect(r8d1882Line(bad)).toBe('')
      expect(r8d1882Level(bad)).toBe(0)
      expect(isR8D1882(bad)).toBe(false)
    }
  })

  it('r8d1882Ids 与表键一致', () => {
    expect(r8d1882Ids()).toEqual(Object.keys(R8D1882))
  })

  it('r8d1882Level / isR8D1882 一致', () => {
    for (const key of Object.keys(R8D1882)) expect(r8d1882Level(key)).toBe(r8d1882Of(key)!.level)
    const hit = Object.keys(R8D1882).find((k) => r8d1882Level(k) >= 2)!
    expect(isR8D1882(hit)).toBe(true)
    expect(isR8D1882('nope')).toBe(false)
  })

  it('r8d1882Line 含文字', () => {
    const key = Object.keys(R8D1882)[0]
    expect(r8d1882Line(key)).toContain(r8d1882Of(key)!.text)
  })
})
