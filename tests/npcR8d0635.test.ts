import { describe, it, expect } from 'vitest'
import { R8D0635, r8d0635Of, r8d0635Line, r8d0635Level, isR8D0635, r8d0635Ids } from '../shared/social/npcR8d0635'

describe('NPC 豁达韵', () => {
  it('每人都有豁达韵记录', () => {
    for (const key of Object.keys(R8D0635)) {
      const v = r8d0635Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0635Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0635)[0]
    const v = r8d0635Of(key)!
    v.text = '污染'
    expect(r8d0635Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0635Of(bad)).toBeNull()
      expect(r8d0635Line(bad)).toBe('')
      expect(r8d0635Level(bad)).toBe(0)
      expect(isR8D0635(bad)).toBe(false)
    }
  })

  it('r8d0635Ids 与表键一致', () => {
    expect(r8d0635Ids()).toEqual(Object.keys(R8D0635))
  })

  it('r8d0635Level / isR8D0635 一致', () => {
    for (const key of Object.keys(R8D0635)) expect(r8d0635Level(key)).toBe(r8d0635Of(key)!.level)
    const hit = Object.keys(R8D0635).find((k) => r8d0635Level(k) >= 5)!
    expect(isR8D0635(hit)).toBe(true)
    expect(isR8D0635('nope')).toBe(false)
  })

  it('r8d0635Line 含文字', () => {
    const key = Object.keys(R8D0635)[0]
    expect(r8d0635Line(key)).toContain(r8d0635Of(key)!.text)
  })
})
