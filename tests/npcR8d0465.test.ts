import { describe, it, expect } from 'vitest'
import { R8D0465, r8d0465Of, r8d0465Line, r8d0465Level, isR8D0465, r8d0465Ids } from '../shared/social/npcR8d0465'

describe('NPC 自信气', () => {
  it('每人都有自信气记录', () => {
    for (const key of Object.keys(R8D0465)) {
      const v = r8d0465Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0465Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0465)[0]
    const v = r8d0465Of(key)!
    v.text = '污染'
    expect(r8d0465Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0465Of(bad)).toBeNull()
      expect(r8d0465Line(bad)).toBe('')
      expect(r8d0465Level(bad)).toBe(0)
      expect(isR8D0465(bad)).toBe(false)
    }
  })

  it('r8d0465Ids 与表键一致', () => {
    expect(r8d0465Ids()).toEqual(Object.keys(R8D0465))
  })

  it('r8d0465Level / isR8D0465 一致', () => {
    for (const key of Object.keys(R8D0465)) expect(r8d0465Level(key)).toBe(r8d0465Of(key)!.level)
    const hit = Object.keys(R8D0465).find((k) => r8d0465Level(k) >= 5)!
    expect(isR8D0465(hit)).toBe(true)
    expect(isR8D0465('nope')).toBe(false)
  })

  it('r8d0465Line 含文字', () => {
    const key = Object.keys(R8D0465)[0]
    expect(r8d0465Line(key)).toContain(r8d0465Of(key)!.text)
  })
})
