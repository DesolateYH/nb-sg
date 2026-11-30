import { describe, it, expect } from 'vitest'
import { R8D1558, r8d1558Of, r8d1558Line, r8d1558Level, isR8D1558, r8d1558Ids } from '../shared/social/npcR8d1558'

describe('NPC 善良见', () => {
  it('每人都有善良见记录', () => {
    for (const key of Object.keys(R8D1558)) {
      const v = r8d1558Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1558Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1558)[0]
    const v = r8d1558Of(key)!
    v.text = '污染'
    expect(r8d1558Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1558Of(bad)).toBeNull()
      expect(r8d1558Line(bad)).toBe('')
      expect(r8d1558Level(bad)).toBe(0)
      expect(isR8D1558(bad)).toBe(false)
    }
  })

  it('r8d1558Ids 与表键一致', () => {
    expect(r8d1558Ids()).toEqual(Object.keys(R8D1558))
  })

  it('r8d1558Level / isR8D1558 一致', () => {
    for (const key of Object.keys(R8D1558)) expect(r8d1558Level(key)).toBe(r8d1558Of(key)!.level)
    const hit = Object.keys(R8D1558).find((k) => r8d1558Level(k) >= 3)!
    expect(isR8D1558(hit)).toBe(true)
    expect(isR8D1558('nope')).toBe(false)
  })

  it('r8d1558Line 含文字', () => {
    const key = Object.keys(R8D1558)[0]
    expect(r8d1558Line(key)).toContain(r8d1558Of(key)!.text)
  })
})
