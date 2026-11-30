import { describe, it, expect } from 'vitest'
import { R8D1260, r8d1260Of, r8d1260Line, r8d1260Level, isR8D1260, r8d1260Ids } from '../shared/social/npcR8d1260'

describe('NPC 朴实意', () => {
  it('每人都有朴实意记录', () => {
    for (const key of Object.keys(R8D1260)) {
      const v = r8d1260Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1260Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1260)[0]
    const v = r8d1260Of(key)!
    v.text = '污染'
    expect(r8d1260Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1260Of(bad)).toBeNull()
      expect(r8d1260Line(bad)).toBe('')
      expect(r8d1260Level(bad)).toBe(0)
      expect(isR8D1260(bad)).toBe(false)
    }
  })

  it('r8d1260Ids 与表键一致', () => {
    expect(r8d1260Ids()).toEqual(Object.keys(R8D1260))
  })

  it('r8d1260Level / isR8D1260 一致', () => {
    for (const key of Object.keys(R8D1260)) expect(r8d1260Level(key)).toBe(r8d1260Of(key)!.level)
    const hit = Object.keys(R8D1260).find((k) => r8d1260Level(k) >= 5)!
    expect(isR8D1260(hit)).toBe(true)
    expect(isR8D1260('nope')).toBe(false)
  })

  it('r8d1260Line 含文字', () => {
    const key = Object.keys(R8D1260)[0]
    expect(r8d1260Line(key)).toContain(r8d1260Of(key)!.text)
  })
})
