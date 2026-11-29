import { describe, it, expect } from 'vitest'
import { R8D0719, r8d0719Of, r8d0719Line, r8d0719Level, isR8D0719, r8d0719Ids } from '../shared/social/npcR8d0719'

describe('NPC 勤快骨', () => {
  it('每人都有勤快骨记录', () => {
    for (const key of Object.keys(R8D0719)) {
      const v = r8d0719Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0719Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0719)[0]
    const v = r8d0719Of(key)!
    v.text = '污染'
    expect(r8d0719Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0719Of(bad)).toBeNull()
      expect(r8d0719Line(bad)).toBe('')
      expect(r8d0719Level(bad)).toBe(0)
      expect(isR8D0719(bad)).toBe(false)
    }
  })

  it('r8d0719Ids 与表键一致', () => {
    expect(r8d0719Ids()).toEqual(Object.keys(R8D0719))
  })

  it('r8d0719Level / isR8D0719 一致', () => {
    for (const key of Object.keys(R8D0719)) expect(r8d0719Level(key)).toBe(r8d0719Of(key)!.level)
    const hit = Object.keys(R8D0719).find((k) => r8d0719Level(k) >= 4)!
    expect(isR8D0719(hit)).toBe(true)
    expect(isR8D0719('nope')).toBe(false)
  })

  it('r8d0719Line 含文字', () => {
    const key = Object.keys(R8D0719)[0]
    expect(r8d0719Line(key)).toContain(r8d0719Of(key)!.text)
  })
})
