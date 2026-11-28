import { describe, it, expect } from 'vitest'
import { LAZINESSES, lazinessOf, lazinessLine, lazinessLevel, isLazyType, lazinessIds } from '../shared/social/npcLaziness'

describe('NPC 懒散', () => {
  it('每人都有懒散记录', () => {
    for (const key of Object.keys(LAZINESSES)) {
      const v = lazinessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('lazinessOf 返回副本，未知给 null', () => {
    const key = Object.keys(LAZINESSES)[0]
    const v = lazinessOf(key)!
    v.text = '污染'
    expect(lazinessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(lazinessOf(bad)).toBeNull()
      expect(lazinessLine(bad)).toBe('')
      expect(lazinessLevel(bad)).toBe(0)
      expect(isLazyType(bad)).toBe(false)
    }
  })

  it('lazinessIds 与表键一致', () => {
    expect(lazinessIds()).toEqual(Object.keys(LAZINESSES))
  })

  it('lazinessLevel / isLazyType 一致', () => {
    for (const key of Object.keys(LAZINESSES)) expect(lazinessLevel(key)).toBe(lazinessOf(key)!.level)
    const hit = Object.keys(LAZINESSES).find((k) => lazinessLevel(k) >= 6)!
    expect(isLazyType(hit)).toBe(true)
    expect(isLazyType('nope')).toBe(false)
  })

  it('lazinessLine 含文字', () => {
    const key = Object.keys(LAZINESSES)[0]
    expect(lazinessLine(key)).toContain(lazinessOf(key)!.text)
  })
})
