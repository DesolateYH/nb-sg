import { describe, it, expect } from 'vitest'
import { R8D0793, r8d0793Of, r8d0793Line, r8d0793Level, isR8D0793, r8d0793Ids } from '../shared/social/npcR8d0793'

describe('NPC 无私骨', () => {
  it('每人都有无私骨记录', () => {
    for (const key of Object.keys(R8D0793)) {
      const v = r8d0793Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0793Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0793)[0]
    const v = r8d0793Of(key)!
    v.text = '污染'
    expect(r8d0793Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0793Of(bad)).toBeNull()
      expect(r8d0793Line(bad)).toBe('')
      expect(r8d0793Level(bad)).toBe(0)
      expect(isR8D0793(bad)).toBe(false)
    }
  })

  it('r8d0793Ids 与表键一致', () => {
    expect(r8d0793Ids()).toEqual(Object.keys(R8D0793))
  })

  it('r8d0793Level / isR8D0793 一致', () => {
    for (const key of Object.keys(R8D0793)) expect(r8d0793Level(key)).toBe(r8d0793Of(key)!.level)
    const hit = Object.keys(R8D0793).find((k) => r8d0793Level(k) >= 3)!
    expect(isR8D0793(hit)).toBe(true)
    expect(isR8D0793('nope')).toBe(false)
  })

  it('r8d0793Line 含文字', () => {
    const key = Object.keys(R8D0793)[0]
    expect(r8d0793Line(key)).toContain(r8d0793Of(key)!.text)
  })
})
