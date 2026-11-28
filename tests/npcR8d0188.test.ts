import { describe, it, expect } from 'vitest'
import { R8D0188, r8d0188Of, r8d0188Line, r8d0188Level, isR8D0188, r8d0188Ids } from '../shared/social/npcR8d0188'

describe('NPC 清白感', () => {
  it('每人都有清白感记录', () => {
    for (const key of Object.keys(R8D0188)) {
      const v = r8d0188Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0188Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0188)[0]
    const v = r8d0188Of(key)!
    v.text = '污染'
    expect(r8d0188Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0188Of(bad)).toBeNull()
      expect(r8d0188Line(bad)).toBe('')
      expect(r8d0188Level(bad)).toBe(0)
      expect(isR8D0188(bad)).toBe(false)
    }
  })

  it('r8d0188Ids 与表键一致', () => {
    expect(r8d0188Ids()).toEqual(Object.keys(R8D0188))
  })

  it('r8d0188Level / isR8D0188 一致', () => {
    for (const key of Object.keys(R8D0188)) expect(r8d0188Level(key)).toBe(r8d0188Of(key)!.level)
    const hit = Object.keys(R8D0188).find((k) => r8d0188Level(k) >= 3)!
    expect(isR8D0188(hit)).toBe(true)
    expect(isR8D0188('nope')).toBe(false)
  })

  it('r8d0188Line 含文字', () => {
    const key = Object.keys(R8D0188)[0]
    expect(r8d0188Line(key)).toContain(r8d0188Of(key)!.text)
  })
})
