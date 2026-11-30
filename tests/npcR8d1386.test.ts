import { describe, it, expect } from 'vitest'
import { R8D1386, r8d1386Of, r8d1386Line, r8d1386Level, isR8D1386, r8d1386Ids } from '../shared/social/npcR8d1386'

describe('NPC 节约念', () => {
  it('每人都有节约念记录', () => {
    for (const key of Object.keys(R8D1386)) {
      const v = r8d1386Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1386Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1386)[0]
    const v = r8d1386Of(key)!
    v.text = '污染'
    expect(r8d1386Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1386Of(bad)).toBeNull()
      expect(r8d1386Line(bad)).toBe('')
      expect(r8d1386Level(bad)).toBe(0)
      expect(isR8D1386(bad)).toBe(false)
    }
  })

  it('r8d1386Ids 与表键一致', () => {
    expect(r8d1386Ids()).toEqual(Object.keys(R8D1386))
  })

  it('r8d1386Level / isR8D1386 一致', () => {
    for (const key of Object.keys(R8D1386)) expect(r8d1386Level(key)).toBe(r8d1386Of(key)!.level)
    const hit = Object.keys(R8D1386).find((k) => r8d1386Level(k) >= 1)!
    expect(isR8D1386(hit)).toBe(true)
    expect(isR8D1386('nope')).toBe(false)
  })

  it('r8d1386Line 含文字', () => {
    const key = Object.keys(R8D1386)[0]
    expect(r8d1386Line(key)).toContain(r8d1386Of(key)!.text)
  })
})
