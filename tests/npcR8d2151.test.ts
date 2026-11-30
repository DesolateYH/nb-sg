import { describe, it, expect } from 'vitest'
import { R8D2151, r8d2151Of, r8d2151Line, r8d2151Level, isR8D2151, r8d2151Ids } from '../shared/social/npcR8d2151'

describe('NPC 正直姿', () => {
  it('每人都有正直姿记录', () => {
    for (const key of Object.keys(R8D2151)) {
      const v = r8d2151Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2151Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2151)[0]
    const v = r8d2151Of(key)!
    v.text = '污染'
    expect(r8d2151Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2151Of(bad)).toBeNull()
      expect(r8d2151Line(bad)).toBe('')
      expect(r8d2151Level(bad)).toBe(0)
      expect(isR8D2151(bad)).toBe(false)
    }
  })

  it('r8d2151Ids 与表键一致', () => {
    expect(r8d2151Ids()).toEqual(Object.keys(R8D2151))
  })

  it('r8d2151Level / isR8D2151 一致', () => {
    for (const key of Object.keys(R8D2151)) expect(r8d2151Level(key)).toBe(r8d2151Of(key)!.level)
    const hit = Object.keys(R8D2151).find((k) => r8d2151Level(k) >= 1)!
    expect(isR8D2151(hit)).toBe(true)
    expect(isR8D2151('nope')).toBe(false)
  })

  it('r8d2151Line 含文字', () => {
    const key = Object.keys(R8D2151)[0]
    expect(r8d2151Line(key)).toContain(r8d2151Of(key)!.text)
  })
})
