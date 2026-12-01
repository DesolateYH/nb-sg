import { describe, it, expect } from 'vitest'
import { R8D2585, r8d2585Of, r8d2585Line, r8d2585Level, isR8D2585, r8d2585Ids } from '../shared/social/npcR8d2585'

describe('NPC 节俭锐', () => {
  it('每人都有节俭锐记录', () => {
    for (const key of Object.keys(R8D2585)) {
      const v = r8d2585Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2585Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2585)[0]
    const v = r8d2585Of(key)!
    v.text = '污染'
    expect(r8d2585Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2585Of(bad)).toBeNull()
      expect(r8d2585Line(bad)).toBe('')
      expect(r8d2585Level(bad)).toBe(0)
      expect(isR8D2585(bad)).toBe(false)
    }
  })

  it('r8d2585Ids 与表键一致', () => {
    expect(r8d2585Ids()).toEqual(Object.keys(R8D2585))
  })

  it('r8d2585Level / isR8D2585 一致', () => {
    for (const key of Object.keys(R8D2585)) expect(r8d2585Level(key)).toBe(r8d2585Of(key)!.level)
    const hit = Object.keys(R8D2585).find((k) => r8d2585Level(k) >= 5)!
    expect(isR8D2585(hit)).toBe(true)
    expect(isR8D2585('nope')).toBe(false)
  })

  it('r8d2585Line 含文字', () => {
    const key = Object.keys(R8D2585)[0]
    expect(r8d2585Line(key)).toContain(r8d2585Of(key)!.text)
  })
})
