import { describe, it, expect } from 'vitest'
import { R8D2311, r8d2311Of, r8d2311Line, r8d2311Level, isR8D2311, r8d2311Ids } from '../shared/social/npcR8d2311'

describe('NPC 从容魂', () => {
  it('每人都有从容魂记录', () => {
    for (const key of Object.keys(R8D2311)) {
      const v = r8d2311Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2311Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2311)[0]
    const v = r8d2311Of(key)!
    v.text = '污染'
    expect(r8d2311Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2311Of(bad)).toBeNull()
      expect(r8d2311Line(bad)).toBe('')
      expect(r8d2311Level(bad)).toBe(0)
      expect(isR8D2311(bad)).toBe(false)
    }
  })

  it('r8d2311Ids 与表键一致', () => {
    expect(r8d2311Ids()).toEqual(Object.keys(R8D2311))
  })

  it('r8d2311Level / isR8D2311 一致', () => {
    for (const key of Object.keys(R8D2311)) expect(r8d2311Level(key)).toBe(r8d2311Of(key)!.level)
    const hit = Object.keys(R8D2311).find((k) => r8d2311Level(k) >= 1)!
    expect(isR8D2311(hit)).toBe(true)
    expect(isR8D2311('nope')).toBe(false)
  })

  it('r8d2311Line 含文字', () => {
    const key = Object.keys(R8D2311)[0]
    expect(r8d2311Line(key)).toContain(r8d2311Of(key)!.text)
  })
})
