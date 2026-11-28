import { describe, it, expect } from 'vitest'
import { OPENNESSES, opennessOf, opennessLine, opennessLevel, isOpen, opennessIds } from '../shared/social/npcOpenness'

describe('NPC 坦率', () => {
  it('每人都有坦率记录', () => {
    for (const key of Object.keys(OPENNESSES)) {
      const v = opennessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('opennessOf 返回副本，未知给 null', () => {
    const key = Object.keys(OPENNESSES)[0]
    const v = opennessOf(key)!
    v.text = '污染'
    expect(opennessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(opennessOf(bad)).toBeNull()
      expect(opennessLine(bad)).toBe('')
      expect(opennessLevel(bad)).toBe(0)
      expect(isOpen(bad)).toBe(false)
    }
  })

  it('opennessIds 与表键一致', () => {
    expect(opennessIds()).toEqual(Object.keys(OPENNESSES))
  })

  it('opennessLevel / isOpen 一致', () => {
    for (const key of Object.keys(OPENNESSES)) expect(opennessLevel(key)).toBe(opennessOf(key)!.level)
    const hit = Object.keys(OPENNESSES).find((k) => opennessLevel(k) >= 7)!
    expect(isOpen(hit)).toBe(true)
    expect(isOpen('nope')).toBe(false)
  })

  it('opennessLine 含文字', () => {
    const key = Object.keys(OPENNESSES)[0]
    expect(opennessLine(key)).toContain(opennessOf(key)!.text)
  })
})
