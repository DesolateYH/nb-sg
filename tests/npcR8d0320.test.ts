import { describe, it, expect } from 'vitest'
import { R8D0320, r8d0320Of, r8d0320Line, r8d0320Level, isR8D0320, r8d0320Ids } from '../shared/social/npcR8d0320'

describe('NPC 刻苦心', () => {
  it('每人都有刻苦心记录', () => {
    for (const key of Object.keys(R8D0320)) {
      const v = r8d0320Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0320Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0320)[0]
    const v = r8d0320Of(key)!
    v.text = '污染'
    expect(r8d0320Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0320Of(bad)).toBeNull()
      expect(r8d0320Line(bad)).toBe('')
      expect(r8d0320Level(bad)).toBe(0)
      expect(isR8D0320(bad)).toBe(false)
    }
  })

  it('r8d0320Ids 与表键一致', () => {
    expect(r8d0320Ids()).toEqual(Object.keys(R8D0320))
  })

  it('r8d0320Level / isR8D0320 一致', () => {
    for (const key of Object.keys(R8D0320)) expect(r8d0320Level(key)).toBe(r8d0320Of(key)!.level)
    const hit = Object.keys(R8D0320).find((k) => r8d0320Level(k) >= 5)!
    expect(isR8D0320(hit)).toBe(true)
    expect(isR8D0320('nope')).toBe(false)
  })

  it('r8d0320Line 含文字', () => {
    const key = Object.keys(R8D0320)[0]
    expect(r8d0320Line(key)).toContain(r8d0320Of(key)!.text)
  })
})
