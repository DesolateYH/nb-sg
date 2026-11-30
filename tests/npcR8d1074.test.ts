import { describe, it, expect } from 'vitest'
import { R8D1074, r8d1074Of, r8d1074Line, r8d1074Level, isR8D1074, r8d1074Ids } from '../shared/social/npcR8d1074'

describe('NPC 粗犷志', () => {
  it('每人都有粗犷志记录', () => {
    for (const key of Object.keys(R8D1074)) {
      const v = r8d1074Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1074Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1074)[0]
    const v = r8d1074Of(key)!
    v.text = '污染'
    expect(r8d1074Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1074Of(bad)).toBeNull()
      expect(r8d1074Line(bad)).toBe('')
      expect(r8d1074Level(bad)).toBe(0)
      expect(isR8D1074(bad)).toBe(false)
    }
  })

  it('r8d1074Ids 与表键一致', () => {
    expect(r8d1074Ids()).toEqual(Object.keys(R8D1074))
  })

  it('r8d1074Level / isR8D1074 一致', () => {
    for (const key of Object.keys(R8D1074)) expect(r8d1074Level(key)).toBe(r8d1074Of(key)!.level)
    const hit = Object.keys(R8D1074).find((k) => r8d1074Level(k) >= 4)!
    expect(isR8D1074(hit)).toBe(true)
    expect(isR8D1074('nope')).toBe(false)
  })

  it('r8d1074Line 含文字', () => {
    const key = Object.keys(R8D1074)[0]
    expect(r8d1074Line(key)).toContain(r8d1074Of(key)!.text)
  })
})
