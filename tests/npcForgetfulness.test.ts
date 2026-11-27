import { describe, it, expect } from 'vitest'
import { FORGETFULNESSES, forgetfulnessOf, forgetfulnessLine, forgetfulnessLevel, isForgetful, forgetfulnessIds } from '../shared/social/npcForgetfulness'

describe('NPC 健忘', () => {
  it('每人都有健忘记录', () => {
    for (const key of Object.keys(FORGETFULNESSES)) {
      const v = forgetfulnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('forgetfulnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(FORGETFULNESSES)[0]
    const v = forgetfulnessOf(key)!
    v.text = '污染'
    expect(forgetfulnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(forgetfulnessOf(bad)).toBeNull()
      expect(forgetfulnessLine(bad)).toBe('')
      expect(forgetfulnessLevel(bad)).toBe(0)
      expect(isForgetful(bad)).toBe(false)
    }
  })

  it('forgetfulnessIds 与表键一致', () => {
    expect(forgetfulnessIds()).toEqual(Object.keys(FORGETFULNESSES))
  })

  it('forgetfulnessLevel / isForgetful 一致', () => {
    for (const key of Object.keys(FORGETFULNESSES)) expect(forgetfulnessLevel(key)).toBe(forgetfulnessOf(key)!.level)
    const hit = Object.keys(FORGETFULNESSES).find((k) => forgetfulnessLevel(k) >= 6)!
    expect(isForgetful(hit)).toBe(true)
    expect(isForgetful('nope')).toBe(false)
  })

  it('forgetfulnessLine 含文字', () => {
    const key = Object.keys(FORGETFULNESSES)[0]
    expect(forgetfulnessLine(key)).toContain(forgetfulnessOf(key)!.text)
  })
})
