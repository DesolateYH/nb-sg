import { describe, it, expect } from 'vitest'
import { R8D0365, r8d0365Of, r8d0365Line, r8d0365Level, isR8D0365, r8d0365Ids } from '../shared/social/npcR8d0365'

describe('NPC 自信心', () => {
  it('每人都有自信心记录', () => {
    for (const key of Object.keys(R8D0365)) {
      const v = r8d0365Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0365Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0365)[0]
    const v = r8d0365Of(key)!
    v.text = '污染'
    expect(r8d0365Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0365Of(bad)).toBeNull()
      expect(r8d0365Line(bad)).toBe('')
      expect(r8d0365Level(bad)).toBe(0)
      expect(isR8D0365(bad)).toBe(false)
    }
  })

  it('r8d0365Ids 与表键一致', () => {
    expect(r8d0365Ids()).toEqual(Object.keys(R8D0365))
  })

  it('r8d0365Level / isR8D0365 一致', () => {
    for (const key of Object.keys(R8D0365)) expect(r8d0365Level(key)).toBe(r8d0365Of(key)!.level)
    const hit = Object.keys(R8D0365).find((k) => r8d0365Level(k) >= 5)!
    expect(isR8D0365(hit)).toBe(true)
    expect(isR8D0365('nope')).toBe(false)
  })

  it('r8d0365Line 含文字', () => {
    const key = Object.keys(R8D0365)[0]
    expect(r8d0365Line(key)).toContain(r8d0365Of(key)!.text)
  })
})
