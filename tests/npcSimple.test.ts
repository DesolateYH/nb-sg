import { describe, it, expect } from 'vitest'
import { SIMPLES, simpleOf, simpleLine, simpleLevel, isSimpleType, simpleIds } from '../shared/social/npcSimple'

describe('NPC 憨厚', () => {
  it('每人都有憨厚记录', () => {
    for (const key of Object.keys(SIMPLES)) {
      const v = simpleOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('simpleOf 返回副本，未知给 null', () => {
    const key = Object.keys(SIMPLES)[0]
    const v = simpleOf(key)!
    v.text = '污染'
    expect(simpleOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(simpleOf(bad)).toBeNull()
      expect(simpleLine(bad)).toBe('')
      expect(simpleLevel(bad)).toBe(0)
      expect(isSimpleType(bad)).toBe(false)
    }
  })

  it('simpleIds 与表键一致', () => {
    expect(simpleIds()).toEqual(Object.keys(SIMPLES))
  })

  it('simpleLevel / isSimpleType 一致', () => {
    for (const key of Object.keys(SIMPLES)) expect(simpleLevel(key)).toBe(simpleOf(key)!.level)
    const hit = Object.keys(SIMPLES).find((k) => simpleLevel(k) >= 6)!
    expect(isSimpleType(hit)).toBe(true)
    expect(isSimpleType('nope')).toBe(false)
  })

  it('simpleLine 含文字', () => {
    const key = Object.keys(SIMPLES)[0]
    expect(simpleLine(key)).toContain(simpleOf(key)!.text)
  })
})
