import { describe, it, expect } from 'vitest'
import { R8D0362, r8d0362Of, r8d0362Line, r8d0362Level, isR8D0362, r8d0362Ids } from '../shared/social/npcR8d0362'

describe('NPC 诙谐心', () => {
  it('每人都有诙谐心记录', () => {
    for (const key of Object.keys(R8D0362)) {
      const v = r8d0362Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0362Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0362)[0]
    const v = r8d0362Of(key)!
    v.text = '污染'
    expect(r8d0362Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0362Of(bad)).toBeNull()
      expect(r8d0362Line(bad)).toBe('')
      expect(r8d0362Level(bad)).toBe(0)
      expect(isR8D0362(bad)).toBe(false)
    }
  })

  it('r8d0362Ids 与表键一致', () => {
    expect(r8d0362Ids()).toEqual(Object.keys(R8D0362))
  })

  it('r8d0362Level / isR8D0362 一致', () => {
    for (const key of Object.keys(R8D0362)) expect(r8d0362Level(key)).toBe(r8d0362Of(key)!.level)
    const hit = Object.keys(R8D0362).find((k) => r8d0362Level(k) >= 2)!
    expect(isR8D0362(hit)).toBe(true)
    expect(isR8D0362('nope')).toBe(false)
  })

  it('r8d0362Line 含文字', () => {
    const key = Object.keys(R8D0362)[0]
    expect(r8d0362Line(key)).toContain(r8d0362Of(key)!.text)
  })
})
