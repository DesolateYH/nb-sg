import { describe, it, expect } from 'vitest'
import { R8D1362, r8d1362Of, r8d1362Line, r8d1362Level, isR8D1362, r8d1362Ids } from '../shared/social/npcR8d1362'

describe('NPC 诙谐念', () => {
  it('每人都有诙谐念记录', () => {
    for (const key of Object.keys(R8D1362)) {
      const v = r8d1362Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1362Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1362)[0]
    const v = r8d1362Of(key)!
    v.text = '污染'
    expect(r8d1362Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1362Of(bad)).toBeNull()
      expect(r8d1362Line(bad)).toBe('')
      expect(r8d1362Level(bad)).toBe(0)
      expect(isR8D1362(bad)).toBe(false)
    }
  })

  it('r8d1362Ids 与表键一致', () => {
    expect(r8d1362Ids()).toEqual(Object.keys(R8D1362))
  })

  it('r8d1362Level / isR8D1362 一致', () => {
    for (const key of Object.keys(R8D1362)) expect(r8d1362Level(key)).toBe(r8d1362Of(key)!.level)
    const hit = Object.keys(R8D1362).find((k) => r8d1362Level(k) >= 2)!
    expect(isR8D1362(hit)).toBe(true)
    expect(isR8D1362('nope')).toBe(false)
  })

  it('r8d1362Line 含文字', () => {
    const key = Object.keys(R8D1362)[0]
    expect(r8d1362Line(key)).toContain(r8d1362Of(key)!.text)
  })
})
