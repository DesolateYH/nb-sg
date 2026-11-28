import { describe, it, expect } from 'vitest'
import { R8D0483, r8d0483Of, r8d0483Line, r8d0483Level, isR8D0483, r8d0483Ids } from '../shared/social/npcR8d0483'

describe('NPC 勤俭气', () => {
  it('每人都有勤俭气记录', () => {
    for (const key of Object.keys(R8D0483)) {
      const v = r8d0483Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0483Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0483)[0]
    const v = r8d0483Of(key)!
    v.text = '污染'
    expect(r8d0483Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0483Of(bad)).toBeNull()
      expect(r8d0483Line(bad)).toBe('')
      expect(r8d0483Level(bad)).toBe(0)
      expect(isR8D0483(bad)).toBe(false)
    }
  })

  it('r8d0483Ids 与表键一致', () => {
    expect(r8d0483Ids()).toEqual(Object.keys(R8D0483))
  })

  it('r8d0483Level / isR8D0483 一致', () => {
    for (const key of Object.keys(R8D0483)) expect(r8d0483Level(key)).toBe(r8d0483Of(key)!.level)
    const hit = Object.keys(R8D0483).find((k) => r8d0483Level(k) >= 3)!
    expect(isR8D0483(hit)).toBe(true)
    expect(isR8D0483('nope')).toBe(false)
  })

  it('r8d0483Line 含文字', () => {
    const key = Object.keys(R8D0483)[0]
    expect(r8d0483Line(key)).toContain(r8d0483Of(key)!.text)
  })
})
