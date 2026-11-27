import { describe, it, expect } from 'vitest'
import { STUBBORNS, stubbornOf, stubbornLine, stubbornLevel, isStubbornType, stubbornIds } from '../shared/social/npcStubborn'

describe('NPC 固执', () => {
  it('每人都有固执记录', () => {
    for (const key of Object.keys(STUBBORNS)) {
      const v = stubbornOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('stubbornOf 返回副本，未知给 null', () => {
    const key = Object.keys(STUBBORNS)[0]
    const v = stubbornOf(key)!
    v.text = '污染'
    expect(stubbornOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(stubbornOf(bad)).toBeNull()
      expect(stubbornLine(bad)).toBe('')
      expect(stubbornLevel(bad)).toBe(0)
      expect(isStubbornType(bad)).toBe(false)
    }
  })

  it('stubbornIds 与表键一致', () => {
    expect(stubbornIds()).toEqual(Object.keys(STUBBORNS))
  })

  it('stubbornLevel / isStubbornType 一致', () => {
    for (const key of Object.keys(STUBBORNS)) expect(stubbornLevel(key)).toBe(stubbornOf(key)!.level)
    const hit = Object.keys(STUBBORNS).find((k) => stubbornLevel(k) >= 7)!
    expect(isStubbornType(hit)).toBe(true)
    expect(isStubbornType('nope')).toBe(false)
  })

  it('stubbornLine 含文字', () => {
    const key = Object.keys(STUBBORNS)[0]
    expect(stubbornLine(key)).toContain(stubbornOf(key)!.text)
  })
})
