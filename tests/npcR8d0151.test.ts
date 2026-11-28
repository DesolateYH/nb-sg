import { describe, it, expect } from 'vitest'
import { R8D0151, r8d0151Of, r8d0151Line, r8d0151Level, isR8D0151, r8d0151Ids } from '../shared/social/npcR8d0151'

describe('NPC 正直感', () => {
  it('每人都有正直感记录', () => {
    for (const key of Object.keys(R8D0151)) {
      const v = r8d0151Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0151Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0151)[0]
    const v = r8d0151Of(key)!
    v.text = '污染'
    expect(r8d0151Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0151Of(bad)).toBeNull()
      expect(r8d0151Line(bad)).toBe('')
      expect(r8d0151Level(bad)).toBe(0)
      expect(isR8D0151(bad)).toBe(false)
    }
  })

  it('r8d0151Ids 与表键一致', () => {
    expect(r8d0151Ids()).toEqual(Object.keys(R8D0151))
  })

  it('r8d0151Level / isR8D0151 一致', () => {
    for (const key of Object.keys(R8D0151)) expect(r8d0151Level(key)).toBe(r8d0151Of(key)!.level)
    const hit = Object.keys(R8D0151).find((k) => r8d0151Level(k) >= 1)!
    expect(isR8D0151(hit)).toBe(true)
    expect(isR8D0151('nope')).toBe(false)
  })

  it('r8d0151Line 含文字', () => {
    const key = Object.keys(R8D0151)[0]
    expect(r8d0151Line(key)).toContain(r8d0151Of(key)!.text)
  })
})
