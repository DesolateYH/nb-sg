import { describe, it, expect } from 'vitest'
import { R8D1259, r8d1259Of, r8d1259Line, r8d1259Level, isR8D1259, r8d1259Ids } from '../shared/social/npcR8d1259'

describe('NPC 纯真意', () => {
  it('每人都有纯真意记录', () => {
    for (const key of Object.keys(R8D1259)) {
      const v = r8d1259Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1259Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1259)[0]
    const v = r8d1259Of(key)!
    v.text = '污染'
    expect(r8d1259Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1259Of(bad)).toBeNull()
      expect(r8d1259Line(bad)).toBe('')
      expect(r8d1259Level(bad)).toBe(0)
      expect(isR8D1259(bad)).toBe(false)
    }
  })

  it('r8d1259Ids 与表键一致', () => {
    expect(r8d1259Ids()).toEqual(Object.keys(R8D1259))
  })

  it('r8d1259Level / isR8D1259 一致', () => {
    for (const key of Object.keys(R8D1259)) expect(r8d1259Level(key)).toBe(r8d1259Of(key)!.level)
    const hit = Object.keys(R8D1259).find((k) => r8d1259Level(k) >= 4)!
    expect(isR8D1259(hit)).toBe(true)
    expect(isR8D1259('nope')).toBe(false)
  })

  it('r8d1259Line 含文字', () => {
    const key = Object.keys(R8D1259)[0]
    expect(r8d1259Line(key)).toContain(r8d1259Of(key)!.text)
  })
})
