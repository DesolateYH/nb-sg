import { describe, it, expect } from 'vitest'
import { R8D0368, r8d0368Of, r8d0368Line, r8d0368Level, isR8D0368, r8d0368Ids } from '../shared/social/npcR8d0368'

describe('NPC 勇猛心', () => {
  it('每人都有勇猛心记录', () => {
    for (const key of Object.keys(R8D0368)) {
      const v = r8d0368Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0368Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0368)[0]
    const v = r8d0368Of(key)!
    v.text = '污染'
    expect(r8d0368Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0368Of(bad)).toBeNull()
      expect(r8d0368Line(bad)).toBe('')
      expect(r8d0368Level(bad)).toBe(0)
      expect(isR8D0368(bad)).toBe(false)
    }
  })

  it('r8d0368Ids 与表键一致', () => {
    expect(r8d0368Ids()).toEqual(Object.keys(R8D0368))
  })

  it('r8d0368Level / isR8D0368 一致', () => {
    for (const key of Object.keys(R8D0368)) expect(r8d0368Level(key)).toBe(r8d0368Of(key)!.level)
    const hit = Object.keys(R8D0368).find((k) => r8d0368Level(k) >= 3)!
    expect(isR8D0368(hit)).toBe(true)
    expect(isR8D0368('nope')).toBe(false)
  })

  it('r8d0368Line 含文字', () => {
    const key = Object.keys(R8D0368)[0]
    expect(r8d0368Line(key)).toContain(r8d0368Of(key)!.text)
  })
})
