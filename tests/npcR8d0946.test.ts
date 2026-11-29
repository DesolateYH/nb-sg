import { describe, it, expect } from 'vitest'
import { R8D0946, r8d0946Of, r8d0946Line, r8d0946Level, isR8D0946, r8d0946Ids } from '../shared/social/npcR8d0946'

describe('NPC 机警锋', () => {
  it('每人都有机警锋记录', () => {
    for (const key of Object.keys(R8D0946)) {
      const v = r8d0946Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0946Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0946)[0]
    const v = r8d0946Of(key)!
    v.text = '污染'
    expect(r8d0946Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0946Of(bad)).toBeNull()
      expect(r8d0946Line(bad)).toBe('')
      expect(r8d0946Level(bad)).toBe(0)
      expect(isR8D0946(bad)).toBe(false)
    }
  })

  it('r8d0946Ids 与表键一致', () => {
    expect(r8d0946Ids()).toEqual(Object.keys(R8D0946))
  })

  it('r8d0946Level / isR8D0946 一致', () => {
    for (const key of Object.keys(R8D0946)) expect(r8d0946Level(key)).toBe(r8d0946Of(key)!.level)
    const hit = Object.keys(R8D0946).find((k) => r8d0946Level(k) >= 1)!
    expect(isR8D0946(hit)).toBe(true)
    expect(isR8D0946('nope')).toBe(false)
  })

  it('r8d0946Line 含文字', () => {
    const key = Object.keys(R8D0946)[0]
    expect(r8d0946Line(key)).toContain(r8d0946Of(key)!.text)
  })
})
