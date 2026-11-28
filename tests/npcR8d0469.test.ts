import { describe, it, expect } from 'vitest'
import { R8D0469, r8d0469Of, r8d0469Line, r8d0469Level, isR8D0469, r8d0469Ids } from '../shared/social/npcR8d0469'

describe('NPC 英勇气', () => {
  it('每人都有英勇气记录', () => {
    for (const key of Object.keys(R8D0469)) {
      const v = r8d0469Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0469Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0469)[0]
    const v = r8d0469Of(key)!
    v.text = '污染'
    expect(r8d0469Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0469Of(bad)).toBeNull()
      expect(r8d0469Line(bad)).toBe('')
      expect(r8d0469Level(bad)).toBe(0)
      expect(isR8D0469(bad)).toBe(false)
    }
  })

  it('r8d0469Ids 与表键一致', () => {
    expect(r8d0469Ids()).toEqual(Object.keys(R8D0469))
  })

  it('r8d0469Level / isR8D0469 一致', () => {
    for (const key of Object.keys(R8D0469)) expect(r8d0469Level(key)).toBe(r8d0469Of(key)!.level)
    const hit = Object.keys(R8D0469).find((k) => r8d0469Level(k) >= 4)!
    expect(isR8D0469(hit)).toBe(true)
    expect(isR8D0469('nope')).toBe(false)
  })

  it('r8d0469Line 含文字', () => {
    const key = Object.keys(R8D0469)[0]
    expect(r8d0469Line(key)).toContain(r8d0469Of(key)!.text)
  })
})
