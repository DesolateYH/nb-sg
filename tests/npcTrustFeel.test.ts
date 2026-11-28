import { describe, it, expect } from 'vitest'
import { TRUSTS, trustOf, trustLine, trustLevel, isTrusting, trustIds } from '../shared/social/npcTrustFeel'

describe('NPC 信赖感', () => {
  it('每人都有信赖感记录', () => {
    for (const key of Object.keys(TRUSTS)) {
      const v = trustOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('trustOf 返回副本，未知给 null', () => {
    const key = Object.keys(TRUSTS)[0]
    const v = trustOf(key)!
    v.text = '污染'
    expect(trustOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(trustOf(bad)).toBeNull()
      expect(trustLine(bad)).toBe('')
      expect(trustLevel(bad)).toBe(0)
      expect(isTrusting(bad)).toBe(false)
    }
  })

  it('trustIds 与表键一致', () => {
    expect(trustIds()).toEqual(Object.keys(TRUSTS))
  })

  it('trustLevel / isTrusting 一致', () => {
    for (const key of Object.keys(TRUSTS)) expect(trustLevel(key)).toBe(trustOf(key)!.level)
    const hit = Object.keys(TRUSTS).find((k) => trustLevel(k) >= 7)!
    expect(isTrusting(hit)).toBe(true)
    expect(isTrusting('nope')).toBe(false)
  })

  it('trustLine 含文字', () => {
    const key = Object.keys(TRUSTS)[0]
    expect(trustLine(key)).toContain(trustOf(key)!.text)
  })
})
