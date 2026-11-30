import { describe, it, expect } from 'vitest'
import { R8D1021, r8d1021Of, r8d1021Line, r8d1021Level, isR8D1021, r8d1021Ids } from '../shared/social/npcR8d1021'

describe('NPC 认真志', () => {
  it('每人都有认真志记录', () => {
    for (const key of Object.keys(R8D1021)) {
      const v = r8d1021Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1021Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1021)[0]
    const v = r8d1021Of(key)!
    v.text = '污染'
    expect(r8d1021Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1021Of(bad)).toBeNull()
      expect(r8d1021Line(bad)).toBe('')
      expect(r8d1021Level(bad)).toBe(0)
      expect(isR8D1021(bad)).toBe(false)
    }
  })

  it('r8d1021Ids 与表键一致', () => {
    expect(r8d1021Ids()).toEqual(Object.keys(R8D1021))
  })

  it('r8d1021Level / isR8D1021 一致', () => {
    for (const key of Object.keys(R8D1021)) expect(r8d1021Level(key)).toBe(r8d1021Of(key)!.level)
    const hit = Object.keys(R8D1021).find((k) => r8d1021Level(k) >= 1)!
    expect(isR8D1021(hit)).toBe(true)
    expect(isR8D1021('nope')).toBe(false)
  })

  it('r8d1021Line 含文字', () => {
    const key = Object.keys(R8D1021)[0]
    expect(r8d1021Line(key)).toContain(r8d1021Of(key)!.text)
  })
})
