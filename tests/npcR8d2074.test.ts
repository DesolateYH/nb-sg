import { describe, it, expect } from 'vitest'
import { R8D2074, r8d2074Of, r8d2074Line, r8d2074Level, isR8D2074, r8d2074Ids } from '../shared/social/npcR8d2074'

describe('NPC 粗犷风', () => {
  it('每人都有粗犷风记录', () => {
    for (const key of Object.keys(R8D2074)) {
      const v = r8d2074Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2074Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2074)[0]
    const v = r8d2074Of(key)!
    v.text = '污染'
    expect(r8d2074Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2074Of(bad)).toBeNull()
      expect(r8d2074Line(bad)).toBe('')
      expect(r8d2074Level(bad)).toBe(0)
      expect(isR8D2074(bad)).toBe(false)
    }
  })

  it('r8d2074Ids 与表键一致', () => {
    expect(r8d2074Ids()).toEqual(Object.keys(R8D2074))
  })

  it('r8d2074Level / isR8D2074 一致', () => {
    for (const key of Object.keys(R8D2074)) expect(r8d2074Level(key)).toBe(r8d2074Of(key)!.level)
    const hit = Object.keys(R8D2074).find((k) => r8d2074Level(k) >= 4)!
    expect(isR8D2074(hit)).toBe(true)
    expect(isR8D2074('nope')).toBe(false)
  })

  it('r8d2074Line 含文字', () => {
    const key = Object.keys(R8D2074)[0]
    expect(r8d2074Line(key)).toContain(r8d2074Of(key)!.text)
  })
})
