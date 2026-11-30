import { describe, it, expect } from 'vitest'
import { R8D1507, r8d1507Of, r8d1507Line, r8d1507Level, isR8D1507, r8d1507Ids } from '../shared/social/npcR8d1507'

describe('NPC 坚毅见', () => {
  it('每人都有坚毅见记录', () => {
    for (const key of Object.keys(R8D1507)) {
      const v = r8d1507Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1507Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1507)[0]
    const v = r8d1507Of(key)!
    v.text = '污染'
    expect(r8d1507Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1507Of(bad)).toBeNull()
      expect(r8d1507Line(bad)).toBe('')
      expect(r8d1507Level(bad)).toBe(0)
      expect(isR8D1507(bad)).toBe(false)
    }
  })

  it('r8d1507Ids 与表键一致', () => {
    expect(r8d1507Ids()).toEqual(Object.keys(R8D1507))
  })

  it('r8d1507Level / isR8D1507 一致', () => {
    for (const key of Object.keys(R8D1507)) expect(r8d1507Level(key)).toBe(r8d1507Of(key)!.level)
    const hit = Object.keys(R8D1507).find((k) => r8d1507Level(k) >= 2)!
    expect(isR8D1507(hit)).toBe(true)
    expect(isR8D1507('nope')).toBe(false)
  })

  it('r8d1507Line 含文字', () => {
    const key = Object.keys(R8D1507)[0]
    expect(r8d1507Line(key)).toContain(r8d1507Of(key)!.text)
  })
})
