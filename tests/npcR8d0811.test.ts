import { describe, it, expect } from 'vitest'
import { R8D0811, r8d0811Of, r8d0811Line, r8d0811Level, isR8D0811, r8d0811Ids } from '../shared/social/npcR8d0811'

describe('NPC 从容胆', () => {
  it('每人都有从容胆记录', () => {
    for (const key of Object.keys(R8D0811)) {
      const v = r8d0811Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0811Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0811)[0]
    const v = r8d0811Of(key)!
    v.text = '污染'
    expect(r8d0811Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0811Of(bad)).toBeNull()
      expect(r8d0811Line(bad)).toBe('')
      expect(r8d0811Level(bad)).toBe(0)
      expect(isR8D0811(bad)).toBe(false)
    }
  })

  it('r8d0811Ids 与表键一致', () => {
    expect(r8d0811Ids()).toEqual(Object.keys(R8D0811))
  })

  it('r8d0811Level / isR8D0811 一致', () => {
    for (const key of Object.keys(R8D0811)) expect(r8d0811Level(key)).toBe(r8d0811Of(key)!.level)
    const hit = Object.keys(R8D0811).find((k) => r8d0811Level(k) >= 1)!
    expect(isR8D0811(hit)).toBe(true)
    expect(isR8D0811('nope')).toBe(false)
  })

  it('r8d0811Line 含文字', () => {
    const key = Object.keys(R8D0811)[0]
    expect(r8d0811Line(key)).toContain(r8d0811Of(key)!.text)
  })
})
