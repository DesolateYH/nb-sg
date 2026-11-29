import { describe, it, expect } from 'vitest'
import { R8D0619, r8d0619Of, r8d0619Line, r8d0619Level, isR8D0619, r8d0619Ids } from '../shared/social/npcR8d0619'

describe('NPC 勤快韵', () => {
  it('每人都有勤快韵记录', () => {
    for (const key of Object.keys(R8D0619)) {
      const v = r8d0619Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0619Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0619)[0]
    const v = r8d0619Of(key)!
    v.text = '污染'
    expect(r8d0619Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0619Of(bad)).toBeNull()
      expect(r8d0619Line(bad)).toBe('')
      expect(r8d0619Level(bad)).toBe(0)
      expect(isR8D0619(bad)).toBe(false)
    }
  })

  it('r8d0619Ids 与表键一致', () => {
    expect(r8d0619Ids()).toEqual(Object.keys(R8D0619))
  })

  it('r8d0619Level / isR8D0619 一致', () => {
    for (const key of Object.keys(R8D0619)) expect(r8d0619Level(key)).toBe(r8d0619Of(key)!.level)
    const hit = Object.keys(R8D0619).find((k) => r8d0619Level(k) >= 4)!
    expect(isR8D0619(hit)).toBe(true)
    expect(isR8D0619('nope')).toBe(false)
  })

  it('r8d0619Line 含文字', () => {
    const key = Object.keys(R8D0619)[0]
    expect(r8d0619Line(key)).toContain(r8d0619Of(key)!.text)
  })
})
