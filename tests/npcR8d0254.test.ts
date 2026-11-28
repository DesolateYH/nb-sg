import { describe, it, expect } from 'vitest'
import { R8D0254, r8d0254Of, r8d0254Line, r8d0254Level, isR8D0254, r8d0254Ids } from '../shared/social/npcR8d0254'

describe('NPC 仗义性', () => {
  it('每人都有仗义性记录', () => {
    for (const key of Object.keys(R8D0254)) {
      const v = r8d0254Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0254Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0254)[0]
    const v = r8d0254Of(key)!
    v.text = '污染'
    expect(r8d0254Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0254Of(bad)).toBeNull()
      expect(r8d0254Line(bad)).toBe('')
      expect(r8d0254Level(bad)).toBe(0)
      expect(isR8D0254(bad)).toBe(false)
    }
  })

  it('r8d0254Ids 与表键一致', () => {
    expect(r8d0254Ids()).toEqual(Object.keys(R8D0254))
  })

  it('r8d0254Level / isR8D0254 一致', () => {
    for (const key of Object.keys(R8D0254)) expect(r8d0254Level(key)).toBe(r8d0254Of(key)!.level)
    const hit = Object.keys(R8D0254).find((k) => r8d0254Level(k) >= 4)!
    expect(isR8D0254(hit)).toBe(true)
    expect(isR8D0254('nope')).toBe(false)
  })

  it('r8d0254Line 含文字', () => {
    const key = Object.keys(R8D0254)[0]
    expect(r8d0254Line(key)).toContain(r8d0254Of(key)!.text)
  })
})
