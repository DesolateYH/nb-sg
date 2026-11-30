import { describe, it, expect } from 'vitest'
import { R8D1877, r8d1877Of, r8d1877Line, r8d1877Level, isR8D1877, r8d1877Ids } from '../shared/social/npcR8d1877'

describe('NPC 坦率格', () => {
  it('每人都有坦率格记录', () => {
    for (const key of Object.keys(R8D1877)) {
      const v = r8d1877Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1877Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1877)[0]
    const v = r8d1877Of(key)!
    v.text = '污染'
    expect(r8d1877Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1877Of(bad)).toBeNull()
      expect(r8d1877Line(bad)).toBe('')
      expect(r8d1877Level(bad)).toBe(0)
      expect(isR8D1877(bad)).toBe(false)
    }
  })

  it('r8d1877Ids 与表键一致', () => {
    expect(r8d1877Ids()).toEqual(Object.keys(R8D1877))
  })

  it('r8d1877Level / isR8D1877 一致', () => {
    for (const key of Object.keys(R8D1877)) expect(r8d1877Level(key)).toBe(r8d1877Of(key)!.level)
    const hit = Object.keys(R8D1877).find((k) => r8d1877Level(k) >= 2)!
    expect(isR8D1877(hit)).toBe(true)
    expect(isR8D1877('nope')).toBe(false)
  })

  it('r8d1877Line 含文字', () => {
    const key = Object.keys(R8D1877)[0]
    expect(r8d1877Line(key)).toContain(r8d1877Of(key)!.text)
  })
})
