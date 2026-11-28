import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  DREAMS, dreamOf, dreamProgress, dreamLine, isDream, dreamCount,
} from '../shared/npc/npcDream'

describe('NPC 心愿', () => {
  it('每人都有心愿，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const d = dreamOf(p.id)!
      expect(d.text.length).toBeGreaterThan(0)
      expect(d.need).toBeGreaterThan(0)
    }
  })

  it('dreamOf 返回副本，未知给 null', () => {
    const d = dreamOf('huolang')!
    d.text = '污染'
    expect(dreamOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(dreamOf(bad)).toBeNull()
      expect(dreamProgress(bad, 0)).toBe(0)
      expect(dreamLine(bad, 0)).toBe('')
      expect(isDream(bad, 'x')).toBe(false)
      expect(dreamCount(bad)).toBe(0)
    }
  })

  it('dreamProgress 是 0..1 的完成度，坏计数退到 0', () => {
    const d = dreamOf('huolang')!
    expect(dreamProgress('huolang', 0)).toBe(0)
    expect(dreamProgress('huolang', d.need)).toBe(1)
    expect(dreamProgress('huolang', d.need * 2)).toBe(1)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x'] as any[]) {
      expect(dreamProgress('huolang', bad)).toBe(0)
    }
  })

  it('isDream 只认本人心愿文字', () => {
    for (const p of NPC_PROFILES) expect(isDream(p.id, dreamOf(p.id)!.text)).toBe(true)
    expect(isDream('huolang', 'nope')).toBe(false)
  })

  it('dreamCount 为 1，dreamLine 含心愿', () => {
    for (const p of NPC_PROFILES) {
      expect(dreamCount(p.id)).toBe(1)
      expect(dreamLine(p.id, 0)).toContain(dreamOf(p.id)!.text)
    }
  })
})
