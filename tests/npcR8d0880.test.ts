import { describe, it, expect } from 'vitest'
import { R8D0880, r8d0880Of, r8d0880Line, r8d0880Level, isR8D0880, r8d0880Ids } from '../shared/social/npcR8d0880'

describe('NPC 温柔胆', () => {
  it('每人都有温柔胆记录', () => {
    for (const key of Object.keys(R8D0880)) {
      const v = r8d0880Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0880Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0880)[0]
    const v = r8d0880Of(key)!
    v.text = '污染'
    expect(r8d0880Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0880Of(bad)).toBeNull()
      expect(r8d0880Line(bad)).toBe('')
      expect(r8d0880Level(bad)).toBe(0)
      expect(isR8D0880(bad)).toBe(false)
    }
  })

  it('r8d0880Ids 与表键一致', () => {
    expect(r8d0880Ids()).toEqual(Object.keys(R8D0880))
  })

  it('r8d0880Level / isR8D0880 一致', () => {
    for (const key of Object.keys(R8D0880)) expect(r8d0880Level(key)).toBe(r8d0880Of(key)!.level)
    const hit = Object.keys(R8D0880).find((k) => r8d0880Level(k) >= 5)!
    expect(isR8D0880(hit)).toBe(true)
    expect(isR8D0880('nope')).toBe(false)
  })

  it('r8d0880Line 含文字', () => {
    const key = Object.keys(R8D0880)[0]
    expect(r8d0880Line(key)).toContain(r8d0880Of(key)!.text)
  })
})
