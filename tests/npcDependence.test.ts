import { describe, it, expect } from 'vitest'
import { DEPENDENCES, dependenceOf, dependenceLine, dependenceLevel, isDependent, dependenceIds } from '../shared/social/npcDependence'

describe('NPC 依赖', () => {
  it('每人都有依赖记录', () => {
    for (const key of Object.keys(DEPENDENCES)) {
      const v = dependenceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('dependenceOf 返回副本，未知给 null', () => {
    const key = Object.keys(DEPENDENCES)[0]
    const v = dependenceOf(key)!
    v.text = '污染'
    expect(dependenceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(dependenceOf(bad)).toBeNull()
      expect(dependenceLine(bad)).toBe('')
      expect(dependenceLevel(bad)).toBe(0)
      expect(isDependent(bad)).toBe(false)
    }
  })

  it('dependenceIds 与表键一致', () => {
    expect(dependenceIds()).toEqual(Object.keys(DEPENDENCES))
  })

  it('dependenceLevel / isDependent 一致', () => {
    for (const key of Object.keys(DEPENDENCES)) expect(dependenceLevel(key)).toBe(dependenceOf(key)!.level)
    const hit = Object.keys(DEPENDENCES).find((k) => dependenceLevel(k) >= 6)!
    expect(isDependent(hit)).toBe(true)
    expect(isDependent('nope')).toBe(false)
  })

  it('dependenceLine 含文字', () => {
    const key = Object.keys(DEPENDENCES)[0]
    expect(dependenceLine(key)).toContain(dependenceOf(key)!.text)
  })
})
