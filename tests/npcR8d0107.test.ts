import { describe, it, expect } from 'vitest'
import { R8D0107, r8d0107Of, r8d0107Line, r8d0107Level, isR8D0107, r8d0107Ids } from '../shared/social/npcR8d0107'

describe('NPC 坚毅感', () => {
  it('每人都有坚毅感记录', () => {
    for (const key of Object.keys(R8D0107)) {
      const v = r8d0107Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0107Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0107)[0]
    const v = r8d0107Of(key)!
    v.text = '污染'
    expect(r8d0107Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0107Of(bad)).toBeNull()
      expect(r8d0107Line(bad)).toBe('')
      expect(r8d0107Level(bad)).toBe(0)
      expect(isR8D0107(bad)).toBe(false)
    }
  })

  it('r8d0107Ids 与表键一致', () => {
    expect(r8d0107Ids()).toEqual(Object.keys(R8D0107))
  })

  it('r8d0107Level / isR8D0107 一致', () => {
    for (const key of Object.keys(R8D0107)) expect(r8d0107Level(key)).toBe(r8d0107Of(key)!.level)
    const hit = Object.keys(R8D0107).find((k) => r8d0107Level(k) >= 2)!
    expect(isR8D0107(hit)).toBe(true)
    expect(isR8D0107('nope')).toBe(false)
  })

  it('r8d0107Line 含文字', () => {
    const key = Object.keys(R8D0107)[0]
    expect(r8d0107Line(key)).toContain(r8d0107Of(key)!.text)
  })
})
