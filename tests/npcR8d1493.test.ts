import { describe, it, expect } from 'vitest'
import { R8D1493, r8d1493Of, r8d1493Line, r8d1493Level, isR8D1493, r8d1493Ids } from '../shared/social/npcR8d1493'

describe('NPC 无私思', () => {
  it('每人都有无私思记录', () => {
    for (const key of Object.keys(R8D1493)) {
      const v = r8d1493Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1493Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1493)[0]
    const v = r8d1493Of(key)!
    v.text = '污染'
    expect(r8d1493Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1493Of(bad)).toBeNull()
      expect(r8d1493Line(bad)).toBe('')
      expect(r8d1493Level(bad)).toBe(0)
      expect(isR8D1493(bad)).toBe(false)
    }
  })

  it('r8d1493Ids 与表键一致', () => {
    expect(r8d1493Ids()).toEqual(Object.keys(R8D1493))
  })

  it('r8d1493Level / isR8D1493 一致', () => {
    for (const key of Object.keys(R8D1493)) expect(r8d1493Level(key)).toBe(r8d1493Of(key)!.level)
    const hit = Object.keys(R8D1493).find((k) => r8d1493Level(k) >= 3)!
    expect(isR8D1493(hit)).toBe(true)
    expect(isR8D1493('nope')).toBe(false)
  })

  it('r8d1493Line 含文字', () => {
    const key = Object.keys(R8D1493)[0]
    expect(r8d1493Line(key)).toContain(r8d1493Of(key)!.text)
  })
})
