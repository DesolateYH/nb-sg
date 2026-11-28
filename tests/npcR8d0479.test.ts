import { describe, it, expect } from 'vitest'
import { R8D0479, r8d0479Of, r8d0479Line, r8d0479Level, isR8D0479, r8d0479Ids } from '../shared/social/npcR8d0479'

describe('NPC 细腻气', () => {
  it('每人都有细腻气记录', () => {
    for (const key of Object.keys(R8D0479)) {
      const v = r8d0479Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0479Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0479)[0]
    const v = r8d0479Of(key)!
    v.text = '污染'
    expect(r8d0479Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0479Of(bad)).toBeNull()
      expect(r8d0479Line(bad)).toBe('')
      expect(r8d0479Level(bad)).toBe(0)
      expect(isR8D0479(bad)).toBe(false)
    }
  })

  it('r8d0479Ids 与表键一致', () => {
    expect(r8d0479Ids()).toEqual(Object.keys(R8D0479))
  })

  it('r8d0479Level / isR8D0479 一致', () => {
    for (const key of Object.keys(R8D0479)) expect(r8d0479Level(key)).toBe(r8d0479Of(key)!.level)
    const hit = Object.keys(R8D0479).find((k) => r8d0479Level(k) >= 4)!
    expect(isR8D0479(hit)).toBe(true)
    expect(isR8D0479('nope')).toBe(false)
  })

  it('r8d0479Line 含文字', () => {
    const key = Object.keys(R8D0479)[0]
    expect(r8d0479Line(key)).toContain(r8d0479Of(key)!.text)
  })
})
