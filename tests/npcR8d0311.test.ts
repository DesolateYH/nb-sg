import { describe, it, expect } from 'vitest'
import { R8D0311, r8d0311Of, r8d0311Line, r8d0311Level, isR8D0311, r8d0311Ids } from '../shared/social/npcR8d0311'

describe('NPC 从容心', () => {
  it('每人都有从容心记录', () => {
    for (const key of Object.keys(R8D0311)) {
      const v = r8d0311Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0311Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0311)[0]
    const v = r8d0311Of(key)!
    v.text = '污染'
    expect(r8d0311Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0311Of(bad)).toBeNull()
      expect(r8d0311Line(bad)).toBe('')
      expect(r8d0311Level(bad)).toBe(0)
      expect(isR8D0311(bad)).toBe(false)
    }
  })

  it('r8d0311Ids 与表键一致', () => {
    expect(r8d0311Ids()).toEqual(Object.keys(R8D0311))
  })

  it('r8d0311Level / isR8D0311 一致', () => {
    for (const key of Object.keys(R8D0311)) expect(r8d0311Level(key)).toBe(r8d0311Of(key)!.level)
    const hit = Object.keys(R8D0311).find((k) => r8d0311Level(k) >= 1)!
    expect(isR8D0311(hit)).toBe(true)
    expect(isR8D0311('nope')).toBe(false)
  })

  it('r8d0311Line 含文字', () => {
    const key = Object.keys(R8D0311)[0]
    expect(r8d0311Line(key)).toContain(r8d0311Of(key)!.text)
  })
})
