import { describe, it, expect } from 'vitest'
import { R8D0135, r8d0135Of, r8d0135Line, r8d0135Level, isR8D0135, r8d0135Ids } from '../shared/social/npcR8d0135'

describe('NPC 豁达感', () => {
  it('每人都有豁达感记录', () => {
    for (const key of Object.keys(R8D0135)) {
      const v = r8d0135Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0135Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0135)[0]
    const v = r8d0135Of(key)!
    v.text = '污染'
    expect(r8d0135Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0135Of(bad)).toBeNull()
      expect(r8d0135Line(bad)).toBe('')
      expect(r8d0135Level(bad)).toBe(0)
      expect(isR8D0135(bad)).toBe(false)
    }
  })

  it('r8d0135Ids 与表键一致', () => {
    expect(r8d0135Ids()).toEqual(Object.keys(R8D0135))
  })

  it('r8d0135Level / isR8D0135 一致', () => {
    for (const key of Object.keys(R8D0135)) expect(r8d0135Level(key)).toBe(r8d0135Of(key)!.level)
    const hit = Object.keys(R8D0135).find((k) => r8d0135Level(k) >= 5)!
    expect(isR8D0135(hit)).toBe(true)
    expect(isR8D0135('nope')).toBe(false)
  })

  it('r8d0135Line 含文字', () => {
    const key = Object.keys(R8D0135)[0]
    expect(r8d0135Line(key)).toContain(r8d0135Of(key)!.text)
  })
})
