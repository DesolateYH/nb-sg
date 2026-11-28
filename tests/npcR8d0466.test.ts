import { describe, it, expect } from 'vitest'
import { R8D0466, r8d0466Of, r8d0466Line, r8d0466Level, isR8D0466, r8d0466Ids } from '../shared/social/npcR8d0466'

describe('NPC 自强气', () => {
  it('每人都有自强气记录', () => {
    for (const key of Object.keys(R8D0466)) {
      const v = r8d0466Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0466Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0466)[0]
    const v = r8d0466Of(key)!
    v.text = '污染'
    expect(r8d0466Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0466Of(bad)).toBeNull()
      expect(r8d0466Line(bad)).toBe('')
      expect(r8d0466Level(bad)).toBe(0)
      expect(isR8D0466(bad)).toBe(false)
    }
  })

  it('r8d0466Ids 与表键一致', () => {
    expect(r8d0466Ids()).toEqual(Object.keys(R8D0466))
  })

  it('r8d0466Level / isR8D0466 一致', () => {
    for (const key of Object.keys(R8D0466)) expect(r8d0466Level(key)).toBe(r8d0466Of(key)!.level)
    const hit = Object.keys(R8D0466).find((k) => r8d0466Level(k) >= 1)!
    expect(isR8D0466(hit)).toBe(true)
    expect(isR8D0466('nope')).toBe(false)
  })

  it('r8d0466Line 含文字', () => {
    const key = Object.keys(R8D0466)[0]
    expect(r8d0466Line(key)).toContain(r8d0466Of(key)!.text)
  })
})
