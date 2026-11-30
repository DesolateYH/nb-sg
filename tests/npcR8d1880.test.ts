import { describe, it, expect } from 'vitest'
import { R8D1880, r8d1880Of, r8d1880Line, r8d1880Level, isR8D1880, r8d1880Ids } from '../shared/social/npcR8d1880'

describe('NPC 温柔格', () => {
  it('每人都有温柔格记录', () => {
    for (const key of Object.keys(R8D1880)) {
      const v = r8d1880Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1880Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1880)[0]
    const v = r8d1880Of(key)!
    v.text = '污染'
    expect(r8d1880Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1880Of(bad)).toBeNull()
      expect(r8d1880Line(bad)).toBe('')
      expect(r8d1880Level(bad)).toBe(0)
      expect(isR8D1880(bad)).toBe(false)
    }
  })

  it('r8d1880Ids 与表键一致', () => {
    expect(r8d1880Ids()).toEqual(Object.keys(R8D1880))
  })

  it('r8d1880Level / isR8D1880 一致', () => {
    for (const key of Object.keys(R8D1880)) expect(r8d1880Level(key)).toBe(r8d1880Of(key)!.level)
    const hit = Object.keys(R8D1880).find((k) => r8d1880Level(k) >= 5)!
    expect(isR8D1880(hit)).toBe(true)
    expect(isR8D1880('nope')).toBe(false)
  })

  it('r8d1880Line 含文字', () => {
    const key = Object.keys(R8D1880)[0]
    expect(r8d1880Line(key)).toContain(r8d1880Of(key)!.text)
  })
})
