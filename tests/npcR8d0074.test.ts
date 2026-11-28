import { describe, it, expect } from 'vitest'
import { R8D0074, r8d0074Of, r8d0074Line, r8d0074Level, isR8D0074, r8d0074Ids } from '../shared/social/npcR8d0074'

describe('NPC 粗犷度', () => {
  it('每人都有粗犷度记录', () => {
    for (const key of Object.keys(R8D0074)) {
      const v = r8d0074Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0074Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0074)[0]
    const v = r8d0074Of(key)!
    v.text = '污染'
    expect(r8d0074Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0074Of(bad)).toBeNull()
      expect(r8d0074Line(bad)).toBe('')
      expect(r8d0074Level(bad)).toBe(0)
      expect(isR8D0074(bad)).toBe(false)
    }
  })

  it('r8d0074Ids 与表键一致', () => {
    expect(r8d0074Ids()).toEqual(Object.keys(R8D0074))
  })

  it('r8d0074Level / isR8D0074 一致', () => {
    for (const key of Object.keys(R8D0074)) expect(r8d0074Level(key)).toBe(r8d0074Of(key)!.level)
    const hit = Object.keys(R8D0074).find((k) => r8d0074Level(k) >= 4)!
    expect(isR8D0074(hit)).toBe(true)
    expect(isR8D0074('nope')).toBe(false)
  })

  it('r8d0074Line 含文字', () => {
    const key = Object.keys(R8D0074)[0]
    expect(r8d0074Line(key)).toContain(r8d0074Of(key)!.text)
  })
})
