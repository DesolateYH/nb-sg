import { describe, it, expect } from 'vitest'
import { R8D0404, r8d0404Of, r8d0404Line, r8d0404Level, isR8D0404, r8d0404Ids } from '../shared/social/npcR8d0404'

describe('NPC 伶俐气', () => {
  it('每人都有伶俐气记录', () => {
    for (const key of Object.keys(R8D0404)) {
      const v = r8d0404Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0404Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0404)[0]
    const v = r8d0404Of(key)!
    v.text = '污染'
    expect(r8d0404Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0404Of(bad)).toBeNull()
      expect(r8d0404Line(bad)).toBe('')
      expect(r8d0404Level(bad)).toBe(0)
      expect(isR8D0404(bad)).toBe(false)
    }
  })

  it('r8d0404Ids 与表键一致', () => {
    expect(r8d0404Ids()).toEqual(Object.keys(R8D0404))
  })

  it('r8d0404Level / isR8D0404 一致', () => {
    for (const key of Object.keys(R8D0404)) expect(r8d0404Level(key)).toBe(r8d0404Of(key)!.level)
    const hit = Object.keys(R8D0404).find((k) => r8d0404Level(k) >= 4)!
    expect(isR8D0404(hit)).toBe(true)
    expect(isR8D0404('nope')).toBe(false)
  })

  it('r8d0404Line 含文字', () => {
    const key = Object.keys(R8D0404)[0]
    expect(r8d0404Line(key)).toContain(r8d0404Of(key)!.text)
  })
})
