import { describe, it, expect } from 'vitest'
import { R8D1368, r8d1368Of, r8d1368Line, r8d1368Level, isR8D1368, r8d1368Ids } from '../shared/social/npcR8d1368'

describe('NPC 勇猛念', () => {
  it('每人都有勇猛念记录', () => {
    for (const key of Object.keys(R8D1368)) {
      const v = r8d1368Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1368Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1368)[0]
    const v = r8d1368Of(key)!
    v.text = '污染'
    expect(r8d1368Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1368Of(bad)).toBeNull()
      expect(r8d1368Line(bad)).toBe('')
      expect(r8d1368Level(bad)).toBe(0)
      expect(isR8D1368(bad)).toBe(false)
    }
  })

  it('r8d1368Ids 与表键一致', () => {
    expect(r8d1368Ids()).toEqual(Object.keys(R8D1368))
  })

  it('r8d1368Level / isR8D1368 一致', () => {
    for (const key of Object.keys(R8D1368)) expect(r8d1368Level(key)).toBe(r8d1368Of(key)!.level)
    const hit = Object.keys(R8D1368).find((k) => r8d1368Level(k) >= 3)!
    expect(isR8D1368(hit)).toBe(true)
    expect(isR8D1368('nope')).toBe(false)
  })

  it('r8d1368Line 含文字', () => {
    const key = Object.keys(R8D1368)[0]
    expect(r8d1368Line(key)).toContain(r8d1368Of(key)!.text)
  })
})
