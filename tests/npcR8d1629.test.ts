import { describe, it, expect } from 'vitest'
import { R8D1629, r8d1629Of, r8d1629Line, r8d1629Level, isR8D1629, r8d1629Ids } from '../shared/social/npcR8d1629'

describe('NPC 忠厚识', () => {
  it('每人都有忠厚识记录', () => {
    for (const key of Object.keys(R8D1629)) {
      const v = r8d1629Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1629Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1629)[0]
    const v = r8d1629Of(key)!
    v.text = '污染'
    expect(r8d1629Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1629Of(bad)).toBeNull()
      expect(r8d1629Line(bad)).toBe('')
      expect(r8d1629Level(bad)).toBe(0)
      expect(isR8D1629(bad)).toBe(false)
    }
  })

  it('r8d1629Ids 与表键一致', () => {
    expect(r8d1629Ids()).toEqual(Object.keys(R8D1629))
  })

  it('r8d1629Level / isR8D1629 一致', () => {
    for (const key of Object.keys(R8D1629)) expect(r8d1629Level(key)).toBe(r8d1629Of(key)!.level)
    const hit = Object.keys(R8D1629).find((k) => r8d1629Level(k) >= 4)!
    expect(isR8D1629(hit)).toBe(true)
    expect(isR8D1629('nope')).toBe(false)
  })

  it('r8d1629Line 含文字', () => {
    const key = Object.keys(R8D1629)[0]
    expect(r8d1629Line(key)).toContain(r8d1629Of(key)!.text)
  })
})
