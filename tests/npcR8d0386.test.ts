import { describe, it, expect } from 'vitest'
import { R8D0386, r8d0386Of, r8d0386Line, r8d0386Level, isR8D0386, r8d0386Ids } from '../shared/social/npcR8d0386'

describe('NPC 节约心', () => {
  it('每人都有节约心记录', () => {
    for (const key of Object.keys(R8D0386)) {
      const v = r8d0386Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0386Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0386)[0]
    const v = r8d0386Of(key)!
    v.text = '污染'
    expect(r8d0386Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0386Of(bad)).toBeNull()
      expect(r8d0386Line(bad)).toBe('')
      expect(r8d0386Level(bad)).toBe(0)
      expect(isR8D0386(bad)).toBe(false)
    }
  })

  it('r8d0386Ids 与表键一致', () => {
    expect(r8d0386Ids()).toEqual(Object.keys(R8D0386))
  })

  it('r8d0386Level / isR8D0386 一致', () => {
    for (const key of Object.keys(R8D0386)) expect(r8d0386Level(key)).toBe(r8d0386Of(key)!.level)
    const hit = Object.keys(R8D0386).find((k) => r8d0386Level(k) >= 1)!
    expect(isR8D0386(hit)).toBe(true)
    expect(isR8D0386('nope')).toBe(false)
  })

  it('r8d0386Line 含文字', () => {
    const key = Object.keys(R8D0386)[0]
    expect(r8d0386Line(key)).toContain(r8d0386Of(key)!.text)
  })
})
