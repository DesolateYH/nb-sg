import { describe, it, expect } from 'vitest'
import { R8D2417, r8d2417Of, r8d2417Line, r8d2417Level, isR8D2417, r8d2417Ids } from '../shared/social/npcR8d2417'

describe('NPC 执着魄', () => {
  it('每人都有执着魄记录', () => {
    for (const key of Object.keys(R8D2417)) {
      const v = r8d2417Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2417Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2417)[0]
    const v = r8d2417Of(key)!
    v.text = '污染'
    expect(r8d2417Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2417Of(bad)).toBeNull()
      expect(r8d2417Line(bad)).toBe('')
      expect(r8d2417Level(bad)).toBe(0)
      expect(isR8D2417(bad)).toBe(false)
    }
  })

  it('r8d2417Ids 与表键一致', () => {
    expect(r8d2417Ids()).toEqual(Object.keys(R8D2417))
  })

  it('r8d2417Level / isR8D2417 一致', () => {
    for (const key of Object.keys(R8D2417)) expect(r8d2417Level(key)).toBe(r8d2417Of(key)!.level)
    const hit = Object.keys(R8D2417).find((k) => r8d2417Level(k) >= 2)!
    expect(isR8D2417(hit)).toBe(true)
    expect(isR8D2417('nope')).toBe(false)
  })

  it('r8d2417Line 含文字', () => {
    const key = Object.keys(R8D2417)[0]
    expect(r8d2417Line(key)).toContain(r8d2417Of(key)!.text)
  })
})
