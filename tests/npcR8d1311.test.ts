import { describe, it, expect } from 'vitest'
import { R8D1311, r8d1311Of, r8d1311Line, r8d1311Level, isR8D1311, r8d1311Ids } from '../shared/social/npcR8d1311'

describe('NPC 从容念', () => {
  it('每人都有从容念记录', () => {
    for (const key of Object.keys(R8D1311)) {
      const v = r8d1311Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1311Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1311)[0]
    const v = r8d1311Of(key)!
    v.text = '污染'
    expect(r8d1311Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1311Of(bad)).toBeNull()
      expect(r8d1311Line(bad)).toBe('')
      expect(r8d1311Level(bad)).toBe(0)
      expect(isR8D1311(bad)).toBe(false)
    }
  })

  it('r8d1311Ids 与表键一致', () => {
    expect(r8d1311Ids()).toEqual(Object.keys(R8D1311))
  })

  it('r8d1311Level / isR8D1311 一致', () => {
    for (const key of Object.keys(R8D1311)) expect(r8d1311Level(key)).toBe(r8d1311Of(key)!.level)
    const hit = Object.keys(R8D1311).find((k) => r8d1311Level(k) >= 1)!
    expect(isR8D1311(hit)).toBe(true)
    expect(isR8D1311('nope')).toBe(false)
  })

  it('r8d1311Line 含文字', () => {
    const key = Object.keys(R8D1311)[0]
    expect(r8d1311Line(key)).toContain(r8d1311Of(key)!.text)
  })
})
