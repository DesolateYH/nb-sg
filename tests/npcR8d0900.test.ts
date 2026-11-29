import { describe, it, expect } from 'vitest'
import { R8D0900, r8d0900Of, r8d0900Line, r8d0900Level, isR8D0900, r8d0900Ids } from '../shared/social/npcR8d0900'

describe('NPC 灵巧胆', () => {
  it('每人都有灵巧胆记录', () => {
    for (const key of Object.keys(R8D0900)) {
      const v = r8d0900Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0900Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0900)[0]
    const v = r8d0900Of(key)!
    v.text = '污染'
    expect(r8d0900Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0900Of(bad)).toBeNull()
      expect(r8d0900Line(bad)).toBe('')
      expect(r8d0900Level(bad)).toBe(0)
      expect(isR8D0900(bad)).toBe(false)
    }
  })

  it('r8d0900Ids 与表键一致', () => {
    expect(r8d0900Ids()).toEqual(Object.keys(R8D0900))
  })

  it('r8d0900Level / isR8D0900 一致', () => {
    for (const key of Object.keys(R8D0900)) expect(r8d0900Level(key)).toBe(r8d0900Of(key)!.level)
    const hit = Object.keys(R8D0900).find((k) => r8d0900Level(k) >= 5)!
    expect(isR8D0900(hit)).toBe(true)
    expect(isR8D0900('nope')).toBe(false)
  })

  it('r8d0900Line 含文字', () => {
    const key = Object.keys(R8D0900)[0]
    expect(r8d0900Line(key)).toContain(r8d0900Of(key)!.text)
  })
})
