import { describe, it, expect } from 'vitest'
import { R8D0474, r8d0474Of, r8d0474Line, r8d0474Level, isR8D0474, r8d0474Ids } from '../shared/social/npcR8d0474'

describe('NPC 粗犷气', () => {
  it('每人都有粗犷气记录', () => {
    for (const key of Object.keys(R8D0474)) {
      const v = r8d0474Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0474Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0474)[0]
    const v = r8d0474Of(key)!
    v.text = '污染'
    expect(r8d0474Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0474Of(bad)).toBeNull()
      expect(r8d0474Line(bad)).toBe('')
      expect(r8d0474Level(bad)).toBe(0)
      expect(isR8D0474(bad)).toBe(false)
    }
  })

  it('r8d0474Ids 与表键一致', () => {
    expect(r8d0474Ids()).toEqual(Object.keys(R8D0474))
  })

  it('r8d0474Level / isR8D0474 一致', () => {
    for (const key of Object.keys(R8D0474)) expect(r8d0474Level(key)).toBe(r8d0474Of(key)!.level)
    const hit = Object.keys(R8D0474).find((k) => r8d0474Level(k) >= 4)!
    expect(isR8D0474(hit)).toBe(true)
    expect(isR8D0474('nope')).toBe(false)
  })

  it('r8d0474Line 含文字', () => {
    const key = Object.keys(R8D0474)[0]
    expect(r8d0474Line(key)).toContain(r8d0474Of(key)!.text)
  })
})
