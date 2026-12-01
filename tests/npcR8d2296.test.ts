import { describe, it, expect } from 'vitest'
import { R8D2296, r8d2296Of, r8d2296Line, r8d2296Level, isR8D2296, r8d2296Ids } from '../shared/social/npcR8d2296'

describe('NPC 专心态', () => {
  it('每人都有专心态记录', () => {
    for (const key of Object.keys(R8D2296)) {
      const v = r8d2296Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2296Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2296)[0]
    const v = r8d2296Of(key)!
    v.text = '污染'
    expect(r8d2296Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2296Of(bad)).toBeNull()
      expect(r8d2296Line(bad)).toBe('')
      expect(r8d2296Level(bad)).toBe(0)
      expect(isR8D2296(bad)).toBe(false)
    }
  })

  it('r8d2296Ids 与表键一致', () => {
    expect(r8d2296Ids()).toEqual(Object.keys(R8D2296))
  })

  it('r8d2296Level / isR8D2296 一致', () => {
    for (const key of Object.keys(R8D2296)) expect(r8d2296Level(key)).toBe(r8d2296Of(key)!.level)
    const hit = Object.keys(R8D2296).find((k) => r8d2296Level(k) >= 1)!
    expect(isR8D2296(hit)).toBe(true)
    expect(isR8D2296('nope')).toBe(false)
  })

  it('r8d2296Line 含文字', () => {
    const key = Object.keys(R8D2296)[0]
    expect(r8d2296Line(key)).toContain(r8d2296Of(key)!.text)
  })
})
