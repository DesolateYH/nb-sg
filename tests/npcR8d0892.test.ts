import { describe, it, expect } from 'vitest'
import { R8D0892, r8d0892Of, r8d0892Line, r8d0892Level, isR8D0892, r8d0892Ids } from '../shared/social/npcR8d0892'

describe('NPC 担当胆', () => {
  it('每人都有担当胆记录', () => {
    for (const key of Object.keys(R8D0892)) {
      const v = r8d0892Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0892Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0892)[0]
    const v = r8d0892Of(key)!
    v.text = '污染'
    expect(r8d0892Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0892Of(bad)).toBeNull()
      expect(r8d0892Line(bad)).toBe('')
      expect(r8d0892Level(bad)).toBe(0)
      expect(isR8D0892(bad)).toBe(false)
    }
  })

  it('r8d0892Ids 与表键一致', () => {
    expect(r8d0892Ids()).toEqual(Object.keys(R8D0892))
  })

  it('r8d0892Level / isR8D0892 一致', () => {
    for (const key of Object.keys(R8D0892)) expect(r8d0892Level(key)).toBe(r8d0892Of(key)!.level)
    const hit = Object.keys(R8D0892).find((k) => r8d0892Level(k) >= 2)!
    expect(isR8D0892(hit)).toBe(true)
    expect(isR8D0892('nope')).toBe(false)
  })

  it('r8d0892Line 含文字', () => {
    const key = Object.keys(R8D0892)[0]
    expect(r8d0892Line(key)).toContain(r8d0892Of(key)!.text)
  })
})
