import { describe, it, expect } from 'vitest'
import { R8D0786, r8d0786Of, r8d0786Line, r8d0786Level, isR8D0786, r8d0786Ids } from '../shared/social/npcR8d0786'

describe('NPC 节约骨', () => {
  it('每人都有节约骨记录', () => {
    for (const key of Object.keys(R8D0786)) {
      const v = r8d0786Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0786Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0786)[0]
    const v = r8d0786Of(key)!
    v.text = '污染'
    expect(r8d0786Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0786Of(bad)).toBeNull()
      expect(r8d0786Line(bad)).toBe('')
      expect(r8d0786Level(bad)).toBe(0)
      expect(isR8D0786(bad)).toBe(false)
    }
  })

  it('r8d0786Ids 与表键一致', () => {
    expect(r8d0786Ids()).toEqual(Object.keys(R8D0786))
  })

  it('r8d0786Level / isR8D0786 一致', () => {
    for (const key of Object.keys(R8D0786)) expect(r8d0786Level(key)).toBe(r8d0786Of(key)!.level)
    const hit = Object.keys(R8D0786).find((k) => r8d0786Level(k) >= 1)!
    expect(isR8D0786(hit)).toBe(true)
    expect(isR8D0786('nope')).toBe(false)
  })

  it('r8d0786Line 含文字', () => {
    const key = Object.keys(R8D0786)[0]
    expect(r8d0786Line(key)).toContain(r8d0786Of(key)!.text)
  })
})
