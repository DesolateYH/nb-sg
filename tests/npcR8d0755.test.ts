import { describe, it, expect } from 'vitest'
import { R8D0755, r8d0755Of, r8d0755Line, r8d0755Level, isR8D0755, r8d0755Ids } from '../shared/social/npcR8d0755'

describe('NPC 侠义骨', () => {
  it('每人都有侠义骨记录', () => {
    for (const key of Object.keys(R8D0755)) {
      const v = r8d0755Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0755Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0755)[0]
    const v = r8d0755Of(key)!
    v.text = '污染'
    expect(r8d0755Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0755Of(bad)).toBeNull()
      expect(r8d0755Line(bad)).toBe('')
      expect(r8d0755Level(bad)).toBe(0)
      expect(isR8D0755(bad)).toBe(false)
    }
  })

  it('r8d0755Ids 与表键一致', () => {
    expect(r8d0755Ids()).toEqual(Object.keys(R8D0755))
  })

  it('r8d0755Level / isR8D0755 一致', () => {
    for (const key of Object.keys(R8D0755)) expect(r8d0755Level(key)).toBe(r8d0755Of(key)!.level)
    const hit = Object.keys(R8D0755).find((k) => r8d0755Level(k) >= 5)!
    expect(isR8D0755(hit)).toBe(true)
    expect(isR8D0755('nope')).toBe(false)
  })

  it('r8d0755Line 含文字', () => {
    const key = Object.keys(R8D0755)[0]
    expect(r8d0755Line(key)).toContain(r8d0755Of(key)!.text)
  })
})
