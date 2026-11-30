import { describe, it, expect } from 'vitest'
import { R8D1979, r8d1979Of, r8d1979Line, r8d1979Level, isR8D1979, r8d1979Ids } from '../shared/social/npcR8d1979'

describe('NPC 细腻怀', () => {
  it('每人都有细腻怀记录', () => {
    for (const key of Object.keys(R8D1979)) {
      const v = r8d1979Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1979Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1979)[0]
    const v = r8d1979Of(key)!
    v.text = '污染'
    expect(r8d1979Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1979Of(bad)).toBeNull()
      expect(r8d1979Line(bad)).toBe('')
      expect(r8d1979Level(bad)).toBe(0)
      expect(isR8D1979(bad)).toBe(false)
    }
  })

  it('r8d1979Ids 与表键一致', () => {
    expect(r8d1979Ids()).toEqual(Object.keys(R8D1979))
  })

  it('r8d1979Level / isR8D1979 一致', () => {
    for (const key of Object.keys(R8D1979)) expect(r8d1979Level(key)).toBe(r8d1979Of(key)!.level)
    const hit = Object.keys(R8D1979).find((k) => r8d1979Level(k) >= 4)!
    expect(isR8D1979(hit)).toBe(true)
    expect(isR8D1979('nope')).toBe(false)
  })

  it('r8d1979Line 含文字', () => {
    const key = Object.keys(R8D1979)[0]
    expect(r8d1979Line(key)).toContain(r8d1979Of(key)!.text)
  })
})
