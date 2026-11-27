import { describe, it, expect } from 'vitest'
import { CAUTIONS, cautionOf, cautionLine, cautionLevel, isCautious, cautionIds } from '../shared/social/npcCaution'

describe('NPC 谨慎', () => {
  it('每人都有谨慎记录', () => {
    for (const key of Object.keys(CAUTIONS)) {
      const v = cautionOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cautionOf 返回副本，未知给 null', () => {
    const key = Object.keys(CAUTIONS)[0]
    const v = cautionOf(key)!
    v.text = '污染'
    expect(cautionOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cautionOf(bad)).toBeNull()
      expect(cautionLine(bad)).toBe('')
      expect(cautionLevel(bad)).toBe(0)
      expect(isCautious(bad)).toBe(false)
    }
  })

  it('cautionIds 与表键一致', () => {
    expect(cautionIds()).toEqual(Object.keys(CAUTIONS))
  })

  it('cautionLevel / isCautious 一致', () => {
    for (const key of Object.keys(CAUTIONS)) expect(cautionLevel(key)).toBe(cautionOf(key)!.level)
    const hit = Object.keys(CAUTIONS).find((k) => cautionLevel(k) >= 7)!
    expect(isCautious(hit)).toBe(true)
    expect(isCautious('nope')).toBe(false)
  })

  it('cautionLine 含文字', () => {
    const key = Object.keys(CAUTIONS)[0]
    expect(cautionLine(key)).toContain(cautionOf(key)!.text)
  })
})
