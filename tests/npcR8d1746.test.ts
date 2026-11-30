import { describe, it, expect } from 'vitest'
import { R8D1746, r8d1746Of, r8d1746Line, r8d1746Level, isR8D1746, r8d1746Ids } from '../shared/social/npcR8d1746'

describe('NPC 机警品', () => {
  it('每人都有机警品记录', () => {
    for (const key of Object.keys(R8D1746)) {
      const v = r8d1746Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1746Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1746)[0]
    const v = r8d1746Of(key)!
    v.text = '污染'
    expect(r8d1746Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1746Of(bad)).toBeNull()
      expect(r8d1746Line(bad)).toBe('')
      expect(r8d1746Level(bad)).toBe(0)
      expect(isR8D1746(bad)).toBe(false)
    }
  })

  it('r8d1746Ids 与表键一致', () => {
    expect(r8d1746Ids()).toEqual(Object.keys(R8D1746))
  })

  it('r8d1746Level / isR8D1746 一致', () => {
    for (const key of Object.keys(R8D1746)) expect(r8d1746Level(key)).toBe(r8d1746Of(key)!.level)
    const hit = Object.keys(R8D1746).find((k) => r8d1746Level(k) >= 1)!
    expect(isR8D1746(hit)).toBe(true)
    expect(isR8D1746('nope')).toBe(false)
  })

  it('r8d1746Line 含文字', () => {
    const key = Object.keys(R8D1746)[0]
    expect(r8d1746Line(key)).toContain(r8d1746Of(key)!.text)
  })
})
