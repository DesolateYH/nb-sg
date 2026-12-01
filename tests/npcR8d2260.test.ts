import { describe, it, expect } from 'vitest'
import { R8D2260, r8d2260Of, r8d2260Line, r8d2260Level, isR8D2260, r8d2260Ids } from '../shared/social/npcR8d2260'

describe('NPC 朴实态', () => {
  it('每人都有朴实态记录', () => {
    for (const key of Object.keys(R8D2260)) {
      const v = r8d2260Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2260Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2260)[0]
    const v = r8d2260Of(key)!
    v.text = '污染'
    expect(r8d2260Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2260Of(bad)).toBeNull()
      expect(r8d2260Line(bad)).toBe('')
      expect(r8d2260Level(bad)).toBe(0)
      expect(isR8D2260(bad)).toBe(false)
    }
  })

  it('r8d2260Ids 与表键一致', () => {
    expect(r8d2260Ids()).toEqual(Object.keys(R8D2260))
  })

  it('r8d2260Level / isR8D2260 一致', () => {
    for (const key of Object.keys(R8D2260)) expect(r8d2260Level(key)).toBe(r8d2260Of(key)!.level)
    const hit = Object.keys(R8D2260).find((k) => r8d2260Level(k) >= 5)!
    expect(isR8D2260(hit)).toBe(true)
    expect(isR8D2260('nope')).toBe(false)
  })

  it('r8d2260Line 含文字', () => {
    const key = Object.keys(R8D2260)[0]
    expect(r8d2260Line(key)).toContain(r8d2260Of(key)!.text)
  })
})
