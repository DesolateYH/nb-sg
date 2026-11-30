import { describe, it, expect } from 'vitest'
import { R8D1296, r8d1296Of, r8d1296Line, r8d1296Level, isR8D1296, r8d1296Ids } from '../shared/social/npcR8d1296'

describe('NPC 专心意', () => {
  it('每人都有专心意记录', () => {
    for (const key of Object.keys(R8D1296)) {
      const v = r8d1296Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1296Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1296)[0]
    const v = r8d1296Of(key)!
    v.text = '污染'
    expect(r8d1296Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1296Of(bad)).toBeNull()
      expect(r8d1296Line(bad)).toBe('')
      expect(r8d1296Level(bad)).toBe(0)
      expect(isR8D1296(bad)).toBe(false)
    }
  })

  it('r8d1296Ids 与表键一致', () => {
    expect(r8d1296Ids()).toEqual(Object.keys(R8D1296))
  })

  it('r8d1296Level / isR8D1296 一致', () => {
    for (const key of Object.keys(R8D1296)) expect(r8d1296Level(key)).toBe(r8d1296Of(key)!.level)
    const hit = Object.keys(R8D1296).find((k) => r8d1296Level(k) >= 1)!
    expect(isR8D1296(hit)).toBe(true)
    expect(isR8D1296('nope')).toBe(false)
  })

  it('r8d1296Line 含文字', () => {
    const key = Object.keys(R8D1296)[0]
    expect(r8d1296Line(key)).toContain(r8d1296Of(key)!.text)
  })
})
