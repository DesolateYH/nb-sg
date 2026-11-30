import { describe, it, expect } from 'vitest'
import { R8D1755, r8d1755Of, r8d1755Line, r8d1755Level, isR8D1755, r8d1755Ids } from '../shared/social/npcR8d1755'

describe('NPC 侠义品', () => {
  it('每人都有侠义品记录', () => {
    for (const key of Object.keys(R8D1755)) {
      const v = r8d1755Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1755Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1755)[0]
    const v = r8d1755Of(key)!
    v.text = '污染'
    expect(r8d1755Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1755Of(bad)).toBeNull()
      expect(r8d1755Line(bad)).toBe('')
      expect(r8d1755Level(bad)).toBe(0)
      expect(isR8D1755(bad)).toBe(false)
    }
  })

  it('r8d1755Ids 与表键一致', () => {
    expect(r8d1755Ids()).toEqual(Object.keys(R8D1755))
  })

  it('r8d1755Level / isR8D1755 一致', () => {
    for (const key of Object.keys(R8D1755)) expect(r8d1755Level(key)).toBe(r8d1755Of(key)!.level)
    const hit = Object.keys(R8D1755).find((k) => r8d1755Level(k) >= 5)!
    expect(isR8D1755(hit)).toBe(true)
    expect(isR8D1755('nope')).toBe(false)
  })

  it('r8d1755Line 含文字', () => {
    const key = Object.keys(R8D1755)[0]
    expect(r8d1755Line(key)).toContain(r8d1755Of(key)!.text)
  })
})
