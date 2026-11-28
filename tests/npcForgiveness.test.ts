import { describe, it, expect } from 'vitest'
import { FORGIVENESSES, forgivenessOf, forgivenessLine, forgivenessLevel, isForgiving, forgivenessIds } from '../shared/social/npcForgiveness'

describe('NPC 宽恕', () => {
  it('每人都有宽恕记录', () => {
    for (const key of Object.keys(FORGIVENESSES)) {
      const v = forgivenessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('forgivenessOf 返回副本，未知给 null', () => {
    const key = Object.keys(FORGIVENESSES)[0]
    const v = forgivenessOf(key)!
    v.text = '污染'
    expect(forgivenessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(forgivenessOf(bad)).toBeNull()
      expect(forgivenessLine(bad)).toBe('')
      expect(forgivenessLevel(bad)).toBe(0)
      expect(isForgiving(bad)).toBe(false)
    }
  })

  it('forgivenessIds 与表键一致', () => {
    expect(forgivenessIds()).toEqual(Object.keys(FORGIVENESSES))
  })

  it('forgivenessLevel / isForgiving 一致', () => {
    for (const key of Object.keys(FORGIVENESSES)) expect(forgivenessLevel(key)).toBe(forgivenessOf(key)!.level)
    const hit = Object.keys(FORGIVENESSES).find((k) => forgivenessLevel(k) >= 6)!
    expect(isForgiving(hit)).toBe(true)
    expect(isForgiving('nope')).toBe(false)
  })

  it('forgivenessLine 含文字', () => {
    const key = Object.keys(FORGIVENESSES)[0]
    expect(forgivenessLine(key)).toContain(forgivenessOf(key)!.text)
  })
})
