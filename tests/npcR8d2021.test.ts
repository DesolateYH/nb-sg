import { describe, it, expect } from 'vitest'
import { R8D2021, r8d2021Of, r8d2021Line, r8d2021Level, isR8D2021, r8d2021Ids } from '../shared/social/npcR8d2021'

describe('NPC 认真风', () => {
  it('每人都有认真风记录', () => {
    for (const key of Object.keys(R8D2021)) {
      const v = r8d2021Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2021Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2021)[0]
    const v = r8d2021Of(key)!
    v.text = '污染'
    expect(r8d2021Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2021Of(bad)).toBeNull()
      expect(r8d2021Line(bad)).toBe('')
      expect(r8d2021Level(bad)).toBe(0)
      expect(isR8D2021(bad)).toBe(false)
    }
  })

  it('r8d2021Ids 与表键一致', () => {
    expect(r8d2021Ids()).toEqual(Object.keys(R8D2021))
  })

  it('r8d2021Level / isR8D2021 一致', () => {
    for (const key of Object.keys(R8D2021)) expect(r8d2021Level(key)).toBe(r8d2021Of(key)!.level)
    const hit = Object.keys(R8D2021).find((k) => r8d2021Level(k) >= 1)!
    expect(isR8D2021(hit)).toBe(true)
    expect(isR8D2021('nope')).toBe(false)
  })

  it('r8d2021Line 含文字', () => {
    const key = Object.keys(R8D2021)[0]
    expect(r8d2021Line(key)).toContain(r8d2021Of(key)!.text)
  })
})
