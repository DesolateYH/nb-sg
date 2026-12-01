import { describe, it, expect } from 'vitest'
import { R8D2362, r8d2362Of, r8d2362Line, r8d2362Level, isR8D2362, r8d2362Ids } from '../shared/social/npcR8d2362'

describe('NPC 诙谐魂', () => {
  it('每人都有诙谐魂记录', () => {
    for (const key of Object.keys(R8D2362)) {
      const v = r8d2362Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2362Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2362)[0]
    const v = r8d2362Of(key)!
    v.text = '污染'
    expect(r8d2362Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2362Of(bad)).toBeNull()
      expect(r8d2362Line(bad)).toBe('')
      expect(r8d2362Level(bad)).toBe(0)
      expect(isR8D2362(bad)).toBe(false)
    }
  })

  it('r8d2362Ids 与表键一致', () => {
    expect(r8d2362Ids()).toEqual(Object.keys(R8D2362))
  })

  it('r8d2362Level / isR8D2362 一致', () => {
    for (const key of Object.keys(R8D2362)) expect(r8d2362Level(key)).toBe(r8d2362Of(key)!.level)
    const hit = Object.keys(R8D2362).find((k) => r8d2362Level(k) >= 2)!
    expect(isR8D2362(hit)).toBe(true)
    expect(isR8D2362('nope')).toBe(false)
  })

  it('r8d2362Line 含文字', () => {
    const key = Object.keys(R8D2362)[0]
    expect(r8d2362Line(key)).toContain(r8d2362Of(key)!.text)
  })
})
