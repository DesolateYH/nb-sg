import { describe, it, expect } from 'vitest'
import { R8D2558, r8d2558Of, r8d2558Line, r8d2558Level, isR8D2558, r8d2558Ids } from '../shared/social/npcR8d2558'

describe('NPC 善良锐', () => {
  it('每人都有善良锐记录', () => {
    for (const key of Object.keys(R8D2558)) {
      const v = r8d2558Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2558Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2558)[0]
    const v = r8d2558Of(key)!
    v.text = '污染'
    expect(r8d2558Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2558Of(bad)).toBeNull()
      expect(r8d2558Line(bad)).toBe('')
      expect(r8d2558Level(bad)).toBe(0)
      expect(isR8D2558(bad)).toBe(false)
    }
  })

  it('r8d2558Ids 与表键一致', () => {
    expect(r8d2558Ids()).toEqual(Object.keys(R8D2558))
  })

  it('r8d2558Level / isR8D2558 一致', () => {
    for (const key of Object.keys(R8D2558)) expect(r8d2558Level(key)).toBe(r8d2558Of(key)!.level)
    const hit = Object.keys(R8D2558).find((k) => r8d2558Level(k) >= 3)!
    expect(isR8D2558(hit)).toBe(true)
    expect(isR8D2558('nope')).toBe(false)
  })

  it('r8d2558Line 含文字', () => {
    const key = Object.keys(R8D2558)[0]
    expect(r8d2558Line(key)).toContain(r8d2558Of(key)!.text)
  })
})
