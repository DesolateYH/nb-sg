import { describe, it, expect } from 'vitest'
import { R8D1811, r8d1811Of, r8d1811Line, r8d1811Level, isR8D1811, r8d1811Ids } from '../shared/social/npcR8d1811'

describe('NPC 从容格', () => {
  it('每人都有从容格记录', () => {
    for (const key of Object.keys(R8D1811)) {
      const v = r8d1811Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1811Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1811)[0]
    const v = r8d1811Of(key)!
    v.text = '污染'
    expect(r8d1811Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1811Of(bad)).toBeNull()
      expect(r8d1811Line(bad)).toBe('')
      expect(r8d1811Level(bad)).toBe(0)
      expect(isR8D1811(bad)).toBe(false)
    }
  })

  it('r8d1811Ids 与表键一致', () => {
    expect(r8d1811Ids()).toEqual(Object.keys(R8D1811))
  })

  it('r8d1811Level / isR8D1811 一致', () => {
    for (const key of Object.keys(R8D1811)) expect(r8d1811Level(key)).toBe(r8d1811Of(key)!.level)
    const hit = Object.keys(R8D1811).find((k) => r8d1811Level(k) >= 1)!
    expect(isR8D1811(hit)).toBe(true)
    expect(isR8D1811('nope')).toBe(false)
  })

  it('r8d1811Line 含文字', () => {
    const key = Object.keys(R8D1811)[0]
    expect(r8d1811Line(key)).toContain(r8d1811Of(key)!.text)
  })
})
