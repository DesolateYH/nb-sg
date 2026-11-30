import { describe, it, expect } from 'vitest'
import { R8D1024, r8d1024Of, r8d1024Line, r8d1024Level, isR8D1024, r8d1024Ids } from '../shared/social/npcR8d1024'

describe('NPC 细心志', () => {
  it('每人都有细心志记录', () => {
    for (const key of Object.keys(R8D1024)) {
      const v = r8d1024Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1024Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1024)[0]
    const v = r8d1024Of(key)!
    v.text = '污染'
    expect(r8d1024Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1024Of(bad)).toBeNull()
      expect(r8d1024Line(bad)).toBe('')
      expect(r8d1024Level(bad)).toBe(0)
      expect(isR8D1024(bad)).toBe(false)
    }
  })

  it('r8d1024Ids 与表键一致', () => {
    expect(r8d1024Ids()).toEqual(Object.keys(R8D1024))
  })

  it('r8d1024Level / isR8D1024 一致', () => {
    for (const key of Object.keys(R8D1024)) expect(r8d1024Level(key)).toBe(r8d1024Of(key)!.level)
    const hit = Object.keys(R8D1024).find((k) => r8d1024Level(k) >= 4)!
    expect(isR8D1024(hit)).toBe(true)
    expect(isR8D1024('nope')).toBe(false)
  })

  it('r8d1024Line 含文字', () => {
    const key = Object.keys(R8D1024)[0]
    expect(r8d1024Line(key)).toContain(r8d1024Of(key)!.text)
  })
})
