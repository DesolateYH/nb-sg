import { describe, it, expect } from 'vitest'
import { DESPAIRS, despairOf, despairLine, despairLevel, isDespairing, despairIds } from '../shared/social/npcDespair'

describe('NPC 绝望', () => {
  it('每人都有绝望记录', () => {
    for (const key of Object.keys(DESPAIRS)) {
      const v = despairOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('despairOf 返回副本，未知给 null', () => {
    const key = Object.keys(DESPAIRS)[0]
    const v = despairOf(key)!
    v.text = '污染'
    expect(despairOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(despairOf(bad)).toBeNull()
      expect(despairLine(bad)).toBe('')
      expect(despairLevel(bad)).toBe(0)
      expect(isDespairing(bad)).toBe(false)
    }
  })

  it('despairIds 与表键一致', () => {
    expect(despairIds()).toEqual(Object.keys(DESPAIRS))
  })

  it('despairLevel / isDespairing 一致', () => {
    for (const key of Object.keys(DESPAIRS)) expect(despairLevel(key)).toBe(despairOf(key)!.level)
    const hit = Object.keys(DESPAIRS).find((k) => despairLevel(k) >= 6)!
    expect(isDespairing(hit)).toBe(true)
    expect(isDespairing('nope')).toBe(false)
  })

  it('despairLine 含文字', () => {
    const key = Object.keys(DESPAIRS)[0]
    expect(despairLine(key)).toContain(despairOf(key)!.text)
  })
})
