import { describe, it, expect } from 'vitest'
import { R8D1585, r8d1585Of, r8d1585Line, r8d1585Level, isR8D1585, r8d1585Ids } from '../shared/social/npcR8d1585'

describe('NPC 节俭见', () => {
  it('每人都有节俭见记录', () => {
    for (const key of Object.keys(R8D1585)) {
      const v = r8d1585Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1585Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1585)[0]
    const v = r8d1585Of(key)!
    v.text = '污染'
    expect(r8d1585Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1585Of(bad)).toBeNull()
      expect(r8d1585Line(bad)).toBe('')
      expect(r8d1585Level(bad)).toBe(0)
      expect(isR8D1585(bad)).toBe(false)
    }
  })

  it('r8d1585Ids 与表键一致', () => {
    expect(r8d1585Ids()).toEqual(Object.keys(R8D1585))
  })

  it('r8d1585Level / isR8D1585 一致', () => {
    for (const key of Object.keys(R8D1585)) expect(r8d1585Level(key)).toBe(r8d1585Of(key)!.level)
    const hit = Object.keys(R8D1585).find((k) => r8d1585Level(k) >= 5)!
    expect(isR8D1585(hit)).toBe(true)
    expect(isR8D1585('nope')).toBe(false)
  })

  it('r8d1585Line 含文字', () => {
    const key = Object.keys(R8D1585)[0]
    expect(r8d1585Line(key)).toContain(r8d1585Of(key)!.text)
  })
})
