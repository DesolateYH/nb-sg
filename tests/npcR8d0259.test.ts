import { describe, it, expect } from 'vitest'
import { R8D0259, r8d0259Of, r8d0259Line, r8d0259Level, isR8D0259, r8d0259Ids } from '../shared/social/npcR8d0259'

describe('NPC 纯真性', () => {
  it('每人都有纯真性记录', () => {
    for (const key of Object.keys(R8D0259)) {
      const v = r8d0259Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0259Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0259)[0]
    const v = r8d0259Of(key)!
    v.text = '污染'
    expect(r8d0259Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0259Of(bad)).toBeNull()
      expect(r8d0259Line(bad)).toBe('')
      expect(r8d0259Level(bad)).toBe(0)
      expect(isR8D0259(bad)).toBe(false)
    }
  })

  it('r8d0259Ids 与表键一致', () => {
    expect(r8d0259Ids()).toEqual(Object.keys(R8D0259))
  })

  it('r8d0259Level / isR8D0259 一致', () => {
    for (const key of Object.keys(R8D0259)) expect(r8d0259Level(key)).toBe(r8d0259Of(key)!.level)
    const hit = Object.keys(R8D0259).find((k) => r8d0259Level(k) >= 4)!
    expect(isR8D0259(hit)).toBe(true)
    expect(isR8D0259('nope')).toBe(false)
  })

  it('r8d0259Line 含文字', () => {
    const key = Object.keys(R8D0259)[0]
    expect(r8d0259Line(key)).toContain(r8d0259Of(key)!.text)
  })
})
