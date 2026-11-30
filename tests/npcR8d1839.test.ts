import { describe, it, expect } from 'vitest'
import { R8D1839, r8d1839Of, r8d1839Line, r8d1839Level, isR8D1839, r8d1839Ids } from '../shared/social/npcR8d1839'

describe('NPC 温和格', () => {
  it('每人都有温和格记录', () => {
    for (const key of Object.keys(R8D1839)) {
      const v = r8d1839Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1839Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1839)[0]
    const v = r8d1839Of(key)!
    v.text = '污染'
    expect(r8d1839Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1839Of(bad)).toBeNull()
      expect(r8d1839Line(bad)).toBe('')
      expect(r8d1839Level(bad)).toBe(0)
      expect(isR8D1839(bad)).toBe(false)
    }
  })

  it('r8d1839Ids 与表键一致', () => {
    expect(r8d1839Ids()).toEqual(Object.keys(R8D1839))
  })

  it('r8d1839Level / isR8D1839 一致', () => {
    for (const key of Object.keys(R8D1839)) expect(r8d1839Level(key)).toBe(r8d1839Of(key)!.level)
    const hit = Object.keys(R8D1839).find((k) => r8d1839Level(k) >= 4)!
    expect(isR8D1839(hit)).toBe(true)
    expect(isR8D1839('nope')).toBe(false)
  })

  it('r8d1839Line 含文字', () => {
    const key = Object.keys(R8D1839)[0]
    expect(r8d1839Line(key)).toContain(r8d1839Of(key)!.text)
  })
})
