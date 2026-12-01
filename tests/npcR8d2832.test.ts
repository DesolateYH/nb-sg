import { describe, it, expect } from 'vitest'
import { R8D2832, r8d2832Of, r8d2832Line, r8d2832Level, isR8D2832, r8d2832Ids } from '../shared/social/npcR8d2832'

describe('NPC 热情肃', () => {
  it('每人都有热情肃记录', () => {
    for (const key of Object.keys(R8D2832)) {
      const v = r8d2832Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2832Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2832)[0]
    const v = r8d2832Of(key)!
    v.text = '污染'
    expect(r8d2832Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2832Of(bad)).toBeNull()
      expect(r8d2832Line(bad)).toBe('')
      expect(r8d2832Level(bad)).toBe(0)
      expect(isR8D2832(bad)).toBe(false)
    }
  })

  it('r8d2832Ids 与表键一致', () => {
    expect(r8d2832Ids()).toEqual(Object.keys(R8D2832))
  })

  it('r8d2832Level / isR8D2832 一致', () => {
    for (const key of Object.keys(R8D2832)) expect(r8d2832Level(key)).toBe(r8d2832Of(key)!.level)
    const hit = Object.keys(R8D2832).find((k) => r8d2832Level(k) >= 2)!
    expect(isR8D2832(hit)).toBe(true)
    expect(isR8D2832('nope')).toBe(false)
  })

  it('r8d2832Line 含文字', () => {
    const key = Object.keys(R8D2832)[0]
    expect(r8d2832Line(key)).toContain(r8d2832Of(key)!.text)
  })
})
