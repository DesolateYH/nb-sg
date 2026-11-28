import { describe, it, expect } from 'vitest'
import { R8D0405, r8d0405Of, r8d0405Line, r8d0405Level, isR8D0405, r8d0405Ids } from '../shared/social/npcR8d0405'

describe('NPC 敏锐气', () => {
  it('每人都有敏锐气记录', () => {
    for (const key of Object.keys(R8D0405)) {
      const v = r8d0405Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0405Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0405)[0]
    const v = r8d0405Of(key)!
    v.text = '污染'
    expect(r8d0405Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0405Of(bad)).toBeNull()
      expect(r8d0405Line(bad)).toBe('')
      expect(r8d0405Level(bad)).toBe(0)
      expect(isR8D0405(bad)).toBe(false)
    }
  })

  it('r8d0405Ids 与表键一致', () => {
    expect(r8d0405Ids()).toEqual(Object.keys(R8D0405))
  })

  it('r8d0405Level / isR8D0405 一致', () => {
    for (const key of Object.keys(R8D0405)) expect(r8d0405Level(key)).toBe(r8d0405Of(key)!.level)
    const hit = Object.keys(R8D0405).find((k) => r8d0405Level(k) >= 5)!
    expect(isR8D0405(hit)).toBe(true)
    expect(isR8D0405('nope')).toBe(false)
  })

  it('r8d0405Line 含文字', () => {
    const key = Object.keys(R8D0405)[0]
    expect(r8d0405Line(key)).toContain(r8d0405Of(key)!.text)
  })
})
