import { describe, it, expect } from 'vitest'
import { R8D0296, r8d0296Of, r8d0296Line, r8d0296Level, isR8D0296, r8d0296Ids } from '../shared/social/npcR8d0296'

describe('NPC 专心性', () => {
  it('每人都有专心性记录', () => {
    for (const key of Object.keys(R8D0296)) {
      const v = r8d0296Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0296Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0296)[0]
    const v = r8d0296Of(key)!
    v.text = '污染'
    expect(r8d0296Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0296Of(bad)).toBeNull()
      expect(r8d0296Line(bad)).toBe('')
      expect(r8d0296Level(bad)).toBe(0)
      expect(isR8D0296(bad)).toBe(false)
    }
  })

  it('r8d0296Ids 与表键一致', () => {
    expect(r8d0296Ids()).toEqual(Object.keys(R8D0296))
  })

  it('r8d0296Level / isR8D0296 一致', () => {
    for (const key of Object.keys(R8D0296)) expect(r8d0296Level(key)).toBe(r8d0296Of(key)!.level)
    const hit = Object.keys(R8D0296).find((k) => r8d0296Level(k) >= 1)!
    expect(isR8D0296(hit)).toBe(true)
    expect(isR8D0296('nope')).toBe(false)
  })

  it('r8d0296Line 含文字', () => {
    const key = Object.keys(R8D0296)[0]
    expect(r8d0296Line(key)).toContain(r8d0296Of(key)!.text)
  })
})
