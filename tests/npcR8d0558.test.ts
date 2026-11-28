import { describe, it, expect } from 'vitest'
import { R8D0558, r8d0558Of, r8d0558Line, r8d0558Level, isR8D0558, r8d0558Ids } from '../shared/social/npcR8d0558'

describe('NPC 善良神', () => {
  it('每人都有善良神记录', () => {
    for (const key of Object.keys(R8D0558)) {
      const v = r8d0558Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0558Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0558)[0]
    const v = r8d0558Of(key)!
    v.text = '污染'
    expect(r8d0558Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0558Of(bad)).toBeNull()
      expect(r8d0558Line(bad)).toBe('')
      expect(r8d0558Level(bad)).toBe(0)
      expect(isR8D0558(bad)).toBe(false)
    }
  })

  it('r8d0558Ids 与表键一致', () => {
    expect(r8d0558Ids()).toEqual(Object.keys(R8D0558))
  })

  it('r8d0558Level / isR8D0558 一致', () => {
    for (const key of Object.keys(R8D0558)) expect(r8d0558Level(key)).toBe(r8d0558Of(key)!.level)
    const hit = Object.keys(R8D0558).find((k) => r8d0558Level(k) >= 3)!
    expect(isR8D0558(hit)).toBe(true)
    expect(isR8D0558('nope')).toBe(false)
  })

  it('r8d0558Line 含文字', () => {
    const key = Object.keys(R8D0558)[0]
    expect(r8d0558Line(key)).toContain(r8d0558Of(key)!.text)
  })
})
