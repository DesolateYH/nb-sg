import { describe, it, expect } from 'vitest'
import { R8D1723, r8d1723Of, r8d1723Line, r8d1723Level, isR8D1723, r8d1723Ids } from '../shared/social/npcR8d1723'

describe('NPC 细致品', () => {
  it('每人都有细致品记录', () => {
    for (const key of Object.keys(R8D1723)) {
      const v = r8d1723Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1723Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1723)[0]
    const v = r8d1723Of(key)!
    v.text = '污染'
    expect(r8d1723Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1723Of(bad)).toBeNull()
      expect(r8d1723Line(bad)).toBe('')
      expect(r8d1723Level(bad)).toBe(0)
      expect(isR8D1723(bad)).toBe(false)
    }
  })

  it('r8d1723Ids 与表键一致', () => {
    expect(r8d1723Ids()).toEqual(Object.keys(R8D1723))
  })

  it('r8d1723Level / isR8D1723 一致', () => {
    for (const key of Object.keys(R8D1723)) expect(r8d1723Level(key)).toBe(r8d1723Of(key)!.level)
    const hit = Object.keys(R8D1723).find((k) => r8d1723Level(k) >= 3)!
    expect(isR8D1723(hit)).toBe(true)
    expect(isR8D1723('nope')).toBe(false)
  })

  it('r8d1723Line 含文字', () => {
    const key = Object.keys(R8D1723)[0]
    expect(r8d1723Line(key)).toContain(r8d1723Of(key)!.text)
  })
})
