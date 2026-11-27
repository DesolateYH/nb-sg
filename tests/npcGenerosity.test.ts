import { describe, it, expect } from 'vitest'
import { GENEROSITIES, generosityOf, generosityLine, generosityLevel, isGenerous, generosityIds } from '../shared/social/npcGenerosity'

describe('NPC 慷慨', () => {
  it('每人都有慷慨记录', () => {
    for (const key of Object.keys(GENEROSITIES)) {
      const v = generosityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('generosityOf 返回副本，未知给 null', () => {
    const key = Object.keys(GENEROSITIES)[0]
    const v = generosityOf(key)!
    v.text = '污染'
    expect(generosityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(generosityOf(bad)).toBeNull()
      expect(generosityLine(bad)).toBe('')
      expect(generosityLevel(bad)).toBe(0)
      expect(isGenerous(bad)).toBe(false)
    }
  })

  it('generosityIds 与表键一致', () => {
    expect(generosityIds()).toEqual(Object.keys(GENEROSITIES))
  })

  it('generosityLevel / isGenerous 一致', () => {
    for (const key of Object.keys(GENEROSITIES)) expect(generosityLevel(key)).toBe(generosityOf(key)!.level)
    const hit = Object.keys(GENEROSITIES).find((k) => generosityLevel(k) >= 7)!
    expect(isGenerous(hit)).toBe(true)
    expect(isGenerous('nope')).toBe(false)
  })

  it('generosityLine 含文字', () => {
    const key = Object.keys(GENEROSITIES)[0]
    expect(generosityLine(key)).toContain(generosityOf(key)!.text)
  })
})
