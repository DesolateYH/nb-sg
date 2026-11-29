import { describe, it, expect } from 'vitest'
import { R8D0875, r8d0875Of, r8d0875Line, r8d0875Level, isR8D0875, r8d0875Ids } from '../shared/social/npcR8d0875'

describe('NPC 豪放胆', () => {
  it('每人都有豪放胆记录', () => {
    for (const key of Object.keys(R8D0875)) {
      const v = r8d0875Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0875Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0875)[0]
    const v = r8d0875Of(key)!
    v.text = '污染'
    expect(r8d0875Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0875Of(bad)).toBeNull()
      expect(r8d0875Line(bad)).toBe('')
      expect(r8d0875Level(bad)).toBe(0)
      expect(isR8D0875(bad)).toBe(false)
    }
  })

  it('r8d0875Ids 与表键一致', () => {
    expect(r8d0875Ids()).toEqual(Object.keys(R8D0875))
  })

  it('r8d0875Level / isR8D0875 一致', () => {
    for (const key of Object.keys(R8D0875)) expect(r8d0875Level(key)).toBe(r8d0875Of(key)!.level)
    const hit = Object.keys(R8D0875).find((k) => r8d0875Level(k) >= 5)!
    expect(isR8D0875(hit)).toBe(true)
    expect(isR8D0875('nope')).toBe(false)
  })

  it('r8d0875Line 含文字', () => {
    const key = Object.keys(R8D0875)[0]
    expect(r8d0875Line(key)).toContain(r8d0875Of(key)!.text)
  })
})
