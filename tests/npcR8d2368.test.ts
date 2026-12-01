import { describe, it, expect } from 'vitest'
import { R8D2368, r8d2368Of, r8d2368Line, r8d2368Level, isR8D2368, r8d2368Ids } from '../shared/social/npcR8d2368'

describe('NPC 勇猛魂', () => {
  it('每人都有勇猛魂记录', () => {
    for (const key of Object.keys(R8D2368)) {
      const v = r8d2368Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2368Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2368)[0]
    const v = r8d2368Of(key)!
    v.text = '污染'
    expect(r8d2368Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2368Of(bad)).toBeNull()
      expect(r8d2368Line(bad)).toBe('')
      expect(r8d2368Level(bad)).toBe(0)
      expect(isR8D2368(bad)).toBe(false)
    }
  })

  it('r8d2368Ids 与表键一致', () => {
    expect(r8d2368Ids()).toEqual(Object.keys(R8D2368))
  })

  it('r8d2368Level / isR8D2368 一致', () => {
    for (const key of Object.keys(R8D2368)) expect(r8d2368Level(key)).toBe(r8d2368Of(key)!.level)
    const hit = Object.keys(R8D2368).find((k) => r8d2368Level(k) >= 3)!
    expect(isR8D2368(hit)).toBe(true)
    expect(isR8D2368('nope')).toBe(false)
  })

  it('r8d2368Line 含文字', () => {
    const key = Object.keys(R8D2368)[0]
    expect(r8d2368Line(key)).toContain(r8d2368Of(key)!.text)
  })
})
