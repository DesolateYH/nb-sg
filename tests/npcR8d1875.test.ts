import { describe, it, expect } from 'vitest'
import { R8D1875, r8d1875Of, r8d1875Line, r8d1875Level, isR8D1875, r8d1875Ids } from '../shared/social/npcR8d1875'

describe('NPC 豪放格', () => {
  it('每人都有豪放格记录', () => {
    for (const key of Object.keys(R8D1875)) {
      const v = r8d1875Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1875Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1875)[0]
    const v = r8d1875Of(key)!
    v.text = '污染'
    expect(r8d1875Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1875Of(bad)).toBeNull()
      expect(r8d1875Line(bad)).toBe('')
      expect(r8d1875Level(bad)).toBe(0)
      expect(isR8D1875(bad)).toBe(false)
    }
  })

  it('r8d1875Ids 与表键一致', () => {
    expect(r8d1875Ids()).toEqual(Object.keys(R8D1875))
  })

  it('r8d1875Level / isR8D1875 一致', () => {
    for (const key of Object.keys(R8D1875)) expect(r8d1875Level(key)).toBe(r8d1875Of(key)!.level)
    const hit = Object.keys(R8D1875).find((k) => r8d1875Level(k) >= 5)!
    expect(isR8D1875(hit)).toBe(true)
    expect(isR8D1875('nope')).toBe(false)
  })

  it('r8d1875Line 含文字', () => {
    const key = Object.keys(R8D1875)[0]
    expect(r8d1875Line(key)).toContain(r8d1875Of(key)!.text)
  })
})
