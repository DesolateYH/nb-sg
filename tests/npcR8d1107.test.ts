import { describe, it, expect } from 'vitest'
import { R8D1107, r8d1107Of, r8d1107Line, r8d1107Level, isR8D1107, r8d1107Ids } from '../shared/social/npcR8d1107'

describe('NPC 坚毅情', () => {
  it('每人都有坚毅情记录', () => {
    for (const key of Object.keys(R8D1107)) {
      const v = r8d1107Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1107Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1107)[0]
    const v = r8d1107Of(key)!
    v.text = '污染'
    expect(r8d1107Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1107Of(bad)).toBeNull()
      expect(r8d1107Line(bad)).toBe('')
      expect(r8d1107Level(bad)).toBe(0)
      expect(isR8D1107(bad)).toBe(false)
    }
  })

  it('r8d1107Ids 与表键一致', () => {
    expect(r8d1107Ids()).toEqual(Object.keys(R8D1107))
  })

  it('r8d1107Level / isR8D1107 一致', () => {
    for (const key of Object.keys(R8D1107)) expect(r8d1107Level(key)).toBe(r8d1107Of(key)!.level)
    const hit = Object.keys(R8D1107).find((k) => r8d1107Level(k) >= 2)!
    expect(isR8D1107(hit)).toBe(true)
    expect(isR8D1107('nope')).toBe(false)
  })

  it('r8d1107Line 含文字', () => {
    const key = Object.keys(R8D1107)[0]
    expect(r8d1107Line(key)).toContain(r8d1107Of(key)!.text)
  })
})
