import { describe, it, expect } from 'vitest'
import { R8D0507, r8d0507Of, r8d0507Line, r8d0507Level, isR8D0507, r8d0507Ids } from '../shared/social/npcR8d0507'

describe('NPC 坚毅神', () => {
  it('每人都有坚毅神记录', () => {
    for (const key of Object.keys(R8D0507)) {
      const v = r8d0507Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0507Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0507)[0]
    const v = r8d0507Of(key)!
    v.text = '污染'
    expect(r8d0507Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0507Of(bad)).toBeNull()
      expect(r8d0507Line(bad)).toBe('')
      expect(r8d0507Level(bad)).toBe(0)
      expect(isR8D0507(bad)).toBe(false)
    }
  })

  it('r8d0507Ids 与表键一致', () => {
    expect(r8d0507Ids()).toEqual(Object.keys(R8D0507))
  })

  it('r8d0507Level / isR8D0507 一致', () => {
    for (const key of Object.keys(R8D0507)) expect(r8d0507Level(key)).toBe(r8d0507Of(key)!.level)
    const hit = Object.keys(R8D0507).find((k) => r8d0507Level(k) >= 2)!
    expect(isR8D0507(hit)).toBe(true)
    expect(isR8D0507('nope')).toBe(false)
  })

  it('r8d0507Line 含文字', () => {
    const key = Object.keys(R8D0507)[0]
    expect(r8d0507Line(key)).toContain(r8d0507Of(key)!.text)
  })
})
