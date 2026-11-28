import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SUMMARY, summaryOf, summaryLine, summaryScore, isInformed, summaryIds } from '../shared/rumor/npcRumorSummary'

describe('传闻总览', () => {
  it('每人都有传闻总览', () => {
    for (const p of NPC_PROFILES) {
      const s = summaryOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.count).toBeGreaterThan(0)
    }
  })

  it('summaryOf 返回副本，未知给 null', () => {
    const s = summaryOf('huolang')!
    s.text = '污染'
    expect(summaryOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(summaryOf(bad)).toBeNull()
      expect(summaryLine(bad)).toBe('')
      expect(summaryScore(bad)).toBe(0)
      expect(isInformed(bad)).toBe(false)
    }
  })

  it('summaryIds 覆盖全部', () => {
    expect(summaryIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('summaryScore 与传闻数一致，isInformed 需够数', () => {
    for (const p of NPC_PROFILES) expect(summaryScore(p.id)).toBe(summaryOf(p.id)!.count)
    const s = summaryOf('huolang')!
    expect(isInformed('huolang', s.count)).toBe(true)
    expect(isInformed('huolang', s.count - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isInformed('huolang', bad)).toBe(false)
    }
  })

  it('summaryLine 含总览文字', () => {
    expect(summaryLine('huolang')).toContain(summaryOf('huolang')!.text)
  })
})
