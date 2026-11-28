import { describe, it, expect } from 'vitest'
import { SHYNESSES, shynessOf, shynessLine, shynessLevel, isShyType, shynessIds } from '../shared/social/npcShyness'

describe('NPC 羞怯', () => {
  it('每人都有羞怯记录', () => {
    for (const key of Object.keys(SHYNESSES)) {
      const v = shynessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('shynessOf 返回副本，未知给 null', () => {
    const key = Object.keys(SHYNESSES)[0]
    const v = shynessOf(key)!
    v.text = '污染'
    expect(shynessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(shynessOf(bad)).toBeNull()
      expect(shynessLine(bad)).toBe('')
      expect(shynessLevel(bad)).toBe(0)
      expect(isShyType(bad)).toBe(false)
    }
  })

  it('shynessIds 与表键一致', () => {
    expect(shynessIds()).toEqual(Object.keys(SHYNESSES))
  })

  it('shynessLevel / isShyType 一致', () => {
    for (const key of Object.keys(SHYNESSES)) expect(shynessLevel(key)).toBe(shynessOf(key)!.level)
    const hit = Object.keys(SHYNESSES).find((k) => shynessLevel(k) >= 6)!
    expect(isShyType(hit)).toBe(true)
    expect(isShyType('nope')).toBe(false)
  })

  it('shynessLine 含文字', () => {
    const key = Object.keys(SHYNESSES)[0]
    expect(shynessLine(key)).toContain(shynessOf(key)!.text)
  })
})
