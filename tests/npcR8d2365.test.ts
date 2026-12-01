import { describe, it, expect } from 'vitest'
import { R8D2365, r8d2365Of, r8d2365Line, r8d2365Level, isR8D2365, r8d2365Ids } from '../shared/social/npcR8d2365'

describe('NPC 自信魂', () => {
  it('每人都有自信魂记录', () => {
    for (const key of Object.keys(R8D2365)) {
      const v = r8d2365Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2365Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2365)[0]
    const v = r8d2365Of(key)!
    v.text = '污染'
    expect(r8d2365Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2365Of(bad)).toBeNull()
      expect(r8d2365Line(bad)).toBe('')
      expect(r8d2365Level(bad)).toBe(0)
      expect(isR8D2365(bad)).toBe(false)
    }
  })

  it('r8d2365Ids 与表键一致', () => {
    expect(r8d2365Ids()).toEqual(Object.keys(R8D2365))
  })

  it('r8d2365Level / isR8D2365 一致', () => {
    for (const key of Object.keys(R8D2365)) expect(r8d2365Level(key)).toBe(r8d2365Of(key)!.level)
    const hit = Object.keys(R8D2365).find((k) => r8d2365Level(k) >= 5)!
    expect(isR8D2365(hit)).toBe(true)
    expect(isR8D2365('nope')).toBe(false)
  })

  it('r8d2365Line 含文字', () => {
    const key = Object.keys(R8D2365)[0]
    expect(r8d2365Line(key)).toContain(r8d2365Of(key)!.text)
  })
})
