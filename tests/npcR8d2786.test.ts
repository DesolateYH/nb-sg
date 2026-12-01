import { describe, it, expect } from 'vitest'
import { R8D2786, r8d2786Of, r8d2786Line, r8d2786Level, isR8D2786, r8d2786Ids } from '../shared/social/npcR8d2786'

describe('NPC 节约朗', () => {
  it('每人都有节约朗记录', () => {
    for (const key of Object.keys(R8D2786)) {
      const v = r8d2786Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2786Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2786)[0]
    const v = r8d2786Of(key)!
    v.text = '污染'
    expect(r8d2786Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2786Of(bad)).toBeNull()
      expect(r8d2786Line(bad)).toBe('')
      expect(r8d2786Level(bad)).toBe(0)
      expect(isR8D2786(bad)).toBe(false)
    }
  })

  it('r8d2786Ids 与表键一致', () => {
    expect(r8d2786Ids()).toEqual(Object.keys(R8D2786))
  })

  it('r8d2786Level / isR8D2786 一致', () => {
    for (const key of Object.keys(R8D2786)) expect(r8d2786Level(key)).toBe(r8d2786Of(key)!.level)
    const hit = Object.keys(R8D2786).find((k) => r8d2786Level(k) >= 1)!
    expect(isR8D2786(hit)).toBe(true)
    expect(isR8D2786('nope')).toBe(false)
  })

  it('r8d2786Line 含文字', () => {
    const key = Object.keys(R8D2786)[0]
    expect(r8d2786Line(key)).toContain(r8d2786Of(key)!.text)
  })
})
