import { describe, it, expect } from 'vitest'
import { R8D2507, r8d2507Of, r8d2507Line, r8d2507Level, isR8D2507, r8d2507Ids } from '../shared/social/npcR8d2507'

describe('NPC 坚毅锐', () => {
  it('每人都有坚毅锐记录', () => {
    for (const key of Object.keys(R8D2507)) {
      const v = r8d2507Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2507Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2507)[0]
    const v = r8d2507Of(key)!
    v.text = '污染'
    expect(r8d2507Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2507Of(bad)).toBeNull()
      expect(r8d2507Line(bad)).toBe('')
      expect(r8d2507Level(bad)).toBe(0)
      expect(isR8D2507(bad)).toBe(false)
    }
  })

  it('r8d2507Ids 与表键一致', () => {
    expect(r8d2507Ids()).toEqual(Object.keys(R8D2507))
  })

  it('r8d2507Level / isR8D2507 一致', () => {
    for (const key of Object.keys(R8D2507)) expect(r8d2507Level(key)).toBe(r8d2507Of(key)!.level)
    const hit = Object.keys(R8D2507).find((k) => r8d2507Level(k) >= 2)!
    expect(isR8D2507(hit)).toBe(true)
    expect(isR8D2507('nope')).toBe(false)
  })

  it('r8d2507Line 含文字', () => {
    const key = Object.keys(R8D2507)[0]
    expect(r8d2507Line(key)).toContain(r8d2507Of(key)!.text)
  })
})
