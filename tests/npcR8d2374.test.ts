import { describe, it, expect } from 'vitest'
import { R8D2374, r8d2374Of, r8d2374Line, r8d2374Level, isR8D2374, r8d2374Ids } from '../shared/social/npcR8d2374'

describe('NPC 粗犷魂', () => {
  it('每人都有粗犷魂记录', () => {
    for (const key of Object.keys(R8D2374)) {
      const v = r8d2374Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2374Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2374)[0]
    const v = r8d2374Of(key)!
    v.text = '污染'
    expect(r8d2374Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2374Of(bad)).toBeNull()
      expect(r8d2374Line(bad)).toBe('')
      expect(r8d2374Level(bad)).toBe(0)
      expect(isR8D2374(bad)).toBe(false)
    }
  })

  it('r8d2374Ids 与表键一致', () => {
    expect(r8d2374Ids()).toEqual(Object.keys(R8D2374))
  })

  it('r8d2374Level / isR8D2374 一致', () => {
    for (const key of Object.keys(R8D2374)) expect(r8d2374Level(key)).toBe(r8d2374Of(key)!.level)
    const hit = Object.keys(R8D2374).find((k) => r8d2374Level(k) >= 4)!
    expect(isR8D2374(hit)).toBe(true)
    expect(isR8D2374('nope')).toBe(false)
  })

  it('r8d2374Line 含文字', () => {
    const key = Object.keys(R8D2374)[0]
    expect(r8d2374Line(key)).toContain(r8d2374Of(key)!.text)
  })
})
