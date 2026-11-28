import { describe, it, expect } from 'vitest'
import { TRUSTFULNESSES, trustfulnessOf, trustfulnessLine, trustfulnessLevel, isTrustful, trustfulnessIds } from '../shared/social/npcTrustfulness'

describe('NPC 信赖他人', () => {
  it('每人都有信赖他人记录', () => {
    for (const key of Object.keys(TRUSTFULNESSES)) {
      const v = trustfulnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('trustfulnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(TRUSTFULNESSES)[0]
    const v = trustfulnessOf(key)!
    v.text = '污染'
    expect(trustfulnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(trustfulnessOf(bad)).toBeNull()
      expect(trustfulnessLine(bad)).toBe('')
      expect(trustfulnessLevel(bad)).toBe(0)
      expect(isTrustful(bad)).toBe(false)
    }
  })

  it('trustfulnessIds 与表键一致', () => {
    expect(trustfulnessIds()).toEqual(Object.keys(TRUSTFULNESSES))
  })

  it('trustfulnessLevel / isTrustful 一致', () => {
    for (const key of Object.keys(TRUSTFULNESSES)) expect(trustfulnessLevel(key)).toBe(trustfulnessOf(key)!.level)
    const hit = Object.keys(TRUSTFULNESSES).find((k) => trustfulnessLevel(k) >= 6)!
    expect(isTrustful(hit)).toBe(true)
    expect(isTrustful('nope')).toBe(false)
  })

  it('trustfulnessLine 含文字', () => {
    const key = Object.keys(TRUSTFULNESSES)[0]
    expect(trustfulnessLine(key)).toContain(trustfulnessOf(key)!.text)
  })
})
