import { describe, it, expect } from 'vitest'
import { R8D2049, r8d2049Of, r8d2049Line, r8d2049Level, isR8D2049, r8d2049Ids } from '../shared/social/npcR8d2049'

describe('NPC 圆滑风', () => {
  it('每人都有圆滑风记录', () => {
    for (const key of Object.keys(R8D2049)) {
      const v = r8d2049Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2049Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2049)[0]
    const v = r8d2049Of(key)!
    v.text = '污染'
    expect(r8d2049Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2049Of(bad)).toBeNull()
      expect(r8d2049Line(bad)).toBe('')
      expect(r8d2049Level(bad)).toBe(0)
      expect(isR8D2049(bad)).toBe(false)
    }
  })

  it('r8d2049Ids 与表键一致', () => {
    expect(r8d2049Ids()).toEqual(Object.keys(R8D2049))
  })

  it('r8d2049Level / isR8D2049 一致', () => {
    for (const key of Object.keys(R8D2049)) expect(r8d2049Level(key)).toBe(r8d2049Of(key)!.level)
    const hit = Object.keys(R8D2049).find((k) => r8d2049Level(k) >= 4)!
    expect(isR8D2049(hit)).toBe(true)
    expect(isR8D2049('nope')).toBe(false)
  })

  it('r8d2049Line 含文字', () => {
    const key = Object.keys(R8D2049)[0]
    expect(r8d2049Line(key)).toContain(r8d2049Of(key)!.text)
  })
})
