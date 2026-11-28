import { describe, it, expect } from 'vitest'
import { R8D0585, r8d0585Of, r8d0585Line, r8d0585Level, isR8D0585, r8d0585Ids } from '../shared/social/npcR8d0585'

describe('NPC 节俭神', () => {
  it('每人都有节俭神记录', () => {
    for (const key of Object.keys(R8D0585)) {
      const v = r8d0585Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0585Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0585)[0]
    const v = r8d0585Of(key)!
    v.text = '污染'
    expect(r8d0585Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0585Of(bad)).toBeNull()
      expect(r8d0585Line(bad)).toBe('')
      expect(r8d0585Level(bad)).toBe(0)
      expect(isR8D0585(bad)).toBe(false)
    }
  })

  it('r8d0585Ids 与表键一致', () => {
    expect(r8d0585Ids()).toEqual(Object.keys(R8D0585))
  })

  it('r8d0585Level / isR8D0585 一致', () => {
    for (const key of Object.keys(R8D0585)) expect(r8d0585Level(key)).toBe(r8d0585Of(key)!.level)
    const hit = Object.keys(R8D0585).find((k) => r8d0585Level(k) >= 5)!
    expect(isR8D0585(hit)).toBe(true)
    expect(isR8D0585('nope')).toBe(false)
  })

  it('r8d0585Line 含文字', () => {
    const key = Object.keys(R8D0585)[0]
    expect(r8d0585Line(key)).toContain(r8d0585Of(key)!.text)
  })
})
