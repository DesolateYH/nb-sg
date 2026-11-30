import { describe, it, expect } from 'vitest'
import { R8D2107, r8d2107Of, r8d2107Line, r8d2107Level, isR8D2107, r8d2107Ids } from '../shared/social/npcR8d2107'

describe('NPC 坚毅姿', () => {
  it('每人都有坚毅姿记录', () => {
    for (const key of Object.keys(R8D2107)) {
      const v = r8d2107Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2107Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2107)[0]
    const v = r8d2107Of(key)!
    v.text = '污染'
    expect(r8d2107Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2107Of(bad)).toBeNull()
      expect(r8d2107Line(bad)).toBe('')
      expect(r8d2107Level(bad)).toBe(0)
      expect(isR8D2107(bad)).toBe(false)
    }
  })

  it('r8d2107Ids 与表键一致', () => {
    expect(r8d2107Ids()).toEqual(Object.keys(R8D2107))
  })

  it('r8d2107Level / isR8D2107 一致', () => {
    for (const key of Object.keys(R8D2107)) expect(r8d2107Level(key)).toBe(r8d2107Of(key)!.level)
    const hit = Object.keys(R8D2107).find((k) => r8d2107Level(k) >= 2)!
    expect(isR8D2107(hit)).toBe(true)
    expect(isR8D2107('nope')).toBe(false)
  })

  it('r8d2107Line 含文字', () => {
    const key = Object.keys(R8D2107)[0]
    expect(r8d2107Line(key)).toContain(r8d2107Of(key)!.text)
  })
})
