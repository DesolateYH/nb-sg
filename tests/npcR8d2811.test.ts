import { describe, it, expect } from 'vitest'
import { R8D2811, r8d2811Of, r8d2811Line, r8d2811Level, isR8D2811, r8d2811Ids } from '../shared/social/npcR8d2811'

describe('NPC 从容肃', () => {
  it('每人都有从容肃记录', () => {
    for (const key of Object.keys(R8D2811)) {
      const v = r8d2811Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2811Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2811)[0]
    const v = r8d2811Of(key)!
    v.text = '污染'
    expect(r8d2811Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2811Of(bad)).toBeNull()
      expect(r8d2811Line(bad)).toBe('')
      expect(r8d2811Level(bad)).toBe(0)
      expect(isR8D2811(bad)).toBe(false)
    }
  })

  it('r8d2811Ids 与表键一致', () => {
    expect(r8d2811Ids()).toEqual(Object.keys(R8D2811))
  })

  it('r8d2811Level / isR8D2811 一致', () => {
    for (const key of Object.keys(R8D2811)) expect(r8d2811Level(key)).toBe(r8d2811Of(key)!.level)
    const hit = Object.keys(R8D2811).find((k) => r8d2811Level(k) >= 1)!
    expect(isR8D2811(hit)).toBe(true)
    expect(isR8D2811('nope')).toBe(false)
  })

  it('r8d2811Line 含文字', () => {
    const key = Object.keys(R8D2811)[0]
    expect(r8d2811Line(key)).toContain(r8d2811Of(key)!.text)
  })
})
