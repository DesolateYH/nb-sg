import { describe, it, expect } from 'vitest'
import { R8D2405, r8d2405Of, r8d2405Line, r8d2405Level, isR8D2405, r8d2405Ids } from '../shared/social/npcR8d2405'

describe('NPC 敏锐魄', () => {
  it('每人都有敏锐魄记录', () => {
    for (const key of Object.keys(R8D2405)) {
      const v = r8d2405Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2405Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2405)[0]
    const v = r8d2405Of(key)!
    v.text = '污染'
    expect(r8d2405Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2405Of(bad)).toBeNull()
      expect(r8d2405Line(bad)).toBe('')
      expect(r8d2405Level(bad)).toBe(0)
      expect(isR8D2405(bad)).toBe(false)
    }
  })

  it('r8d2405Ids 与表键一致', () => {
    expect(r8d2405Ids()).toEqual(Object.keys(R8D2405))
  })

  it('r8d2405Level / isR8D2405 一致', () => {
    for (const key of Object.keys(R8D2405)) expect(r8d2405Level(key)).toBe(r8d2405Of(key)!.level)
    const hit = Object.keys(R8D2405).find((k) => r8d2405Level(k) >= 5)!
    expect(isR8D2405(hit)).toBe(true)
    expect(isR8D2405('nope')).toBe(false)
  })

  it('r8d2405Line 含文字', () => {
    const key = Object.keys(R8D2405)[0]
    expect(r8d2405Line(key)).toContain(r8d2405Of(key)!.text)
  })
})
