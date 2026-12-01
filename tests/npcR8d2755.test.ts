import { describe, it, expect } from 'vitest'
import { R8D2755, r8d2755Of, r8d2755Line, r8d2755Level, isR8D2755, r8d2755Ids } from '../shared/social/npcR8d2755'

describe('NPC 侠义朗', () => {
  it('每人都有侠义朗记录', () => {
    for (const key of Object.keys(R8D2755)) {
      const v = r8d2755Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2755Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2755)[0]
    const v = r8d2755Of(key)!
    v.text = '污染'
    expect(r8d2755Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2755Of(bad)).toBeNull()
      expect(r8d2755Line(bad)).toBe('')
      expect(r8d2755Level(bad)).toBe(0)
      expect(isR8D2755(bad)).toBe(false)
    }
  })

  it('r8d2755Ids 与表键一致', () => {
    expect(r8d2755Ids()).toEqual(Object.keys(R8D2755))
  })

  it('r8d2755Level / isR8D2755 一致', () => {
    for (const key of Object.keys(R8D2755)) expect(r8d2755Level(key)).toBe(r8d2755Of(key)!.level)
    const hit = Object.keys(R8D2755).find((k) => r8d2755Level(k) >= 5)!
    expect(isR8D2755(hit)).toBe(true)
    expect(isR8D2755('nope')).toBe(false)
  })

  it('r8d2755Line 含文字', () => {
    const key = Object.keys(R8D2755)[0]
    expect(r8d2755Line(key)).toContain(r8d2755Of(key)!.text)
  })
})
