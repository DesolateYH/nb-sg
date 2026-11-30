import { describe, it, expect } from 'vitest'
import { R8D1537, r8d1537Of, r8d1537Line, r8d1537Level, isR8D1537, r8d1537Ids } from '../shared/social/npcR8d1537'

describe('NPC 宽容见', () => {
  it('每人都有宽容见记录', () => {
    for (const key of Object.keys(R8D1537)) {
      const v = r8d1537Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1537Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1537)[0]
    const v = r8d1537Of(key)!
    v.text = '污染'
    expect(r8d1537Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1537Of(bad)).toBeNull()
      expect(r8d1537Line(bad)).toBe('')
      expect(r8d1537Level(bad)).toBe(0)
      expect(isR8D1537(bad)).toBe(false)
    }
  })

  it('r8d1537Ids 与表键一致', () => {
    expect(r8d1537Ids()).toEqual(Object.keys(R8D1537))
  })

  it('r8d1537Level / isR8D1537 一致', () => {
    for (const key of Object.keys(R8D1537)) expect(r8d1537Level(key)).toBe(r8d1537Of(key)!.level)
    const hit = Object.keys(R8D1537).find((k) => r8d1537Level(k) >= 2)!
    expect(isR8D1537(hit)).toBe(true)
    expect(isR8D1537('nope')).toBe(false)
  })

  it('r8d1537Line 含文字', () => {
    const key = Object.keys(R8D1537)[0]
    expect(r8d1537Line(key)).toContain(r8d1537Of(key)!.text)
  })
})
