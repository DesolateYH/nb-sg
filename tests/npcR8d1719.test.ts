import { describe, it, expect } from 'vitest'
import { R8D1719, r8d1719Of, r8d1719Line, r8d1719Level, isR8D1719, r8d1719Ids } from '../shared/social/npcR8d1719'

describe('NPC 勤快品', () => {
  it('每人都有勤快品记录', () => {
    for (const key of Object.keys(R8D1719)) {
      const v = r8d1719Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1719Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1719)[0]
    const v = r8d1719Of(key)!
    v.text = '污染'
    expect(r8d1719Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1719Of(bad)).toBeNull()
      expect(r8d1719Line(bad)).toBe('')
      expect(r8d1719Level(bad)).toBe(0)
      expect(isR8D1719(bad)).toBe(false)
    }
  })

  it('r8d1719Ids 与表键一致', () => {
    expect(r8d1719Ids()).toEqual(Object.keys(R8D1719))
  })

  it('r8d1719Level / isR8D1719 一致', () => {
    for (const key of Object.keys(R8D1719)) expect(r8d1719Level(key)).toBe(r8d1719Of(key)!.level)
    const hit = Object.keys(R8D1719).find((k) => r8d1719Level(k) >= 4)!
    expect(isR8D1719(hit)).toBe(true)
    expect(isR8D1719('nope')).toBe(false)
  })

  it('r8d1719Line 含文字', () => {
    const key = Object.keys(R8D1719)[0]
    expect(r8d1719Line(key)).toContain(r8d1719Of(key)!.text)
  })
})
