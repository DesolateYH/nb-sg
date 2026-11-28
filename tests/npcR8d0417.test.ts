import { describe, it, expect } from 'vitest'
import { R8D0417, r8d0417Of, r8d0417Line, r8d0417Level, isR8D0417, r8d0417Ids } from '../shared/social/npcR8d0417'

describe('NPC 执着气', () => {
  it('每人都有执着气记录', () => {
    for (const key of Object.keys(R8D0417)) {
      const v = r8d0417Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0417Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0417)[0]
    const v = r8d0417Of(key)!
    v.text = '污染'
    expect(r8d0417Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0417Of(bad)).toBeNull()
      expect(r8d0417Line(bad)).toBe('')
      expect(r8d0417Level(bad)).toBe(0)
      expect(isR8D0417(bad)).toBe(false)
    }
  })

  it('r8d0417Ids 与表键一致', () => {
    expect(r8d0417Ids()).toEqual(Object.keys(R8D0417))
  })

  it('r8d0417Level / isR8D0417 一致', () => {
    for (const key of Object.keys(R8D0417)) expect(r8d0417Level(key)).toBe(r8d0417Of(key)!.level)
    const hit = Object.keys(R8D0417).find((k) => r8d0417Level(k) >= 2)!
    expect(isR8D0417(hit)).toBe(true)
    expect(isR8D0417('nope')).toBe(false)
  })

  it('r8d0417Line 含文字', () => {
    const key = Object.keys(R8D0417)[0]
    expect(r8d0417Line(key)).toContain(r8d0417Of(key)!.text)
  })
})
