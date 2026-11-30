import { describe, it, expect } from 'vitest'
import { R8D1411, r8d1411Of, r8d1411Line, r8d1411Level, isR8D1411, r8d1411Ids } from '../shared/social/npcR8d1411'

describe('NPC 从容思', () => {
  it('每人都有从容思记录', () => {
    for (const key of Object.keys(R8D1411)) {
      const v = r8d1411Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1411Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1411)[0]
    const v = r8d1411Of(key)!
    v.text = '污染'
    expect(r8d1411Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1411Of(bad)).toBeNull()
      expect(r8d1411Line(bad)).toBe('')
      expect(r8d1411Level(bad)).toBe(0)
      expect(isR8D1411(bad)).toBe(false)
    }
  })

  it('r8d1411Ids 与表键一致', () => {
    expect(r8d1411Ids()).toEqual(Object.keys(R8D1411))
  })

  it('r8d1411Level / isR8D1411 一致', () => {
    for (const key of Object.keys(R8D1411)) expect(r8d1411Level(key)).toBe(r8d1411Of(key)!.level)
    const hit = Object.keys(R8D1411).find((k) => r8d1411Level(k) >= 1)!
    expect(isR8D1411(hit)).toBe(true)
    expect(isR8D1411('nope')).toBe(false)
  })

  it('r8d1411Line 含文字', () => {
    const key = Object.keys(R8D1411)[0]
    expect(r8d1411Line(key)).toContain(r8d1411Of(key)!.text)
  })
})
