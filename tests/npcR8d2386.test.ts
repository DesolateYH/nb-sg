import { describe, it, expect } from 'vitest'
import { R8D2386, r8d2386Of, r8d2386Line, r8d2386Level, isR8D2386, r8d2386Ids } from '../shared/social/npcR8d2386'

describe('NPC 节约魂', () => {
  it('每人都有节约魂记录', () => {
    for (const key of Object.keys(R8D2386)) {
      const v = r8d2386Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2386Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2386)[0]
    const v = r8d2386Of(key)!
    v.text = '污染'
    expect(r8d2386Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2386Of(bad)).toBeNull()
      expect(r8d2386Line(bad)).toBe('')
      expect(r8d2386Level(bad)).toBe(0)
      expect(isR8D2386(bad)).toBe(false)
    }
  })

  it('r8d2386Ids 与表键一致', () => {
    expect(r8d2386Ids()).toEqual(Object.keys(R8D2386))
  })

  it('r8d2386Level / isR8D2386 一致', () => {
    for (const key of Object.keys(R8D2386)) expect(r8d2386Level(key)).toBe(r8d2386Of(key)!.level)
    const hit = Object.keys(R8D2386).find((k) => r8d2386Level(k) >= 1)!
    expect(isR8D2386(hit)).toBe(true)
    expect(isR8D2386('nope')).toBe(false)
  })

  it('r8d2386Line 含文字', () => {
    const key = Object.keys(R8D2386)[0]
    expect(r8d2386Line(key)).toContain(r8d2386Of(key)!.text)
  })
})
