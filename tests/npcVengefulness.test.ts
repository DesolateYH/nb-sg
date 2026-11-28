import { describe, it, expect } from 'vitest'
import { VENGEFULNESSES, vengefulnessOf, vengefulnessLine, vengefulnessLevel, isVengefulType, vengefulnessIds } from '../shared/social/npcVengefulness'

describe('NPC 记仇', () => {
  it('每人都有记仇记录', () => {
    for (const key of Object.keys(VENGEFULNESSES)) {
      const v = vengefulnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('vengefulnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(VENGEFULNESSES)[0]
    const v = vengefulnessOf(key)!
    v.text = '污染'
    expect(vengefulnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(vengefulnessOf(bad)).toBeNull()
      expect(vengefulnessLine(bad)).toBe('')
      expect(vengefulnessLevel(bad)).toBe(0)
      expect(isVengefulType(bad)).toBe(false)
    }
  })

  it('vengefulnessIds 与表键一致', () => {
    expect(vengefulnessIds()).toEqual(Object.keys(VENGEFULNESSES))
  })

  it('vengefulnessLevel / isVengefulType 一致', () => {
    for (const key of Object.keys(VENGEFULNESSES)) expect(vengefulnessLevel(key)).toBe(vengefulnessOf(key)!.level)
    const hit = Object.keys(VENGEFULNESSES).find((k) => vengefulnessLevel(k) >= 7)!
    expect(isVengefulType(hit)).toBe(true)
    expect(isVengefulType('nope')).toBe(false)
  })

  it('vengefulnessLine 含文字', () => {
    const key = Object.keys(VENGEFULNESSES)[0]
    expect(vengefulnessLine(key)).toContain(vengefulnessOf(key)!.text)
  })
})
