import { describe, it, expect } from 'vitest'
import { R8D1405, r8d1405Of, r8d1405Line, r8d1405Level, isR8D1405, r8d1405Ids } from '../shared/social/npcR8d1405'

describe('NPC 敏锐思', () => {
  it('每人都有敏锐思记录', () => {
    for (const key of Object.keys(R8D1405)) {
      const v = r8d1405Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1405Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1405)[0]
    const v = r8d1405Of(key)!
    v.text = '污染'
    expect(r8d1405Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1405Of(bad)).toBeNull()
      expect(r8d1405Line(bad)).toBe('')
      expect(r8d1405Level(bad)).toBe(0)
      expect(isR8D1405(bad)).toBe(false)
    }
  })

  it('r8d1405Ids 与表键一致', () => {
    expect(r8d1405Ids()).toEqual(Object.keys(R8D1405))
  })

  it('r8d1405Level / isR8D1405 一致', () => {
    for (const key of Object.keys(R8D1405)) expect(r8d1405Level(key)).toBe(r8d1405Of(key)!.level)
    const hit = Object.keys(R8D1405).find((k) => r8d1405Level(k) >= 5)!
    expect(isR8D1405(hit)).toBe(true)
    expect(isR8D1405('nope')).toBe(false)
  })

  it('r8d1405Line 含文字', () => {
    const key = Object.keys(R8D1405)[0]
    expect(r8d1405Line(key)).toContain(r8d1405Of(key)!.text)
  })
})
