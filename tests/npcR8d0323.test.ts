import { describe, it, expect } from 'vitest'
import { R8D0323, r8d0323Of, r8d0323Line, r8d0323Level, isR8D0323, r8d0323Ids } from '../shared/social/npcR8d0323'

describe('NPC 细致心', () => {
  it('每人都有细致心记录', () => {
    for (const key of Object.keys(R8D0323)) {
      const v = r8d0323Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0323Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0323)[0]
    const v = r8d0323Of(key)!
    v.text = '污染'
    expect(r8d0323Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0323Of(bad)).toBeNull()
      expect(r8d0323Line(bad)).toBe('')
      expect(r8d0323Level(bad)).toBe(0)
      expect(isR8D0323(bad)).toBe(false)
    }
  })

  it('r8d0323Ids 与表键一致', () => {
    expect(r8d0323Ids()).toEqual(Object.keys(R8D0323))
  })

  it('r8d0323Level / isR8D0323 一致', () => {
    for (const key of Object.keys(R8D0323)) expect(r8d0323Level(key)).toBe(r8d0323Of(key)!.level)
    const hit = Object.keys(R8D0323).find((k) => r8d0323Level(k) >= 3)!
    expect(isR8D0323(hit)).toBe(true)
    expect(isR8D0323('nope')).toBe(false)
  })

  it('r8d0323Line 含文字', () => {
    const key = Object.keys(R8D0323)[0]
    expect(r8d0323Line(key)).toContain(r8d0323Of(key)!.text)
  })
})
