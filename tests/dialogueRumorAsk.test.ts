import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { ASKS, askOf, askLine, askCost, canAskRumor, askIds } from '../shared/dialogueview/dialogueRumorAsk'

describe('NPC 打听传闻', () => {
  it('每人都有打听条目', () => {
    for (const p of NPC_PROFILES) {
      const a = askOf(p.id)!
      expect(a.text.length).toBeGreaterThan(0)
      expect(a.cost).toBeGreaterThanOrEqual(0)
    }
  })

  it('askOf 返回副本，未知给 null', () => {
    const a = askOf('huolang')!
    a.text = '污染'
    expect(askOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(askOf(bad)).toBeNull()
      expect(askLine(bad)).toBe('')
      expect(askCost(bad)).toBe(0)
      expect(canAskRumor(bad, 100)).toBe(false)
    }
  })

  it('askIds 覆盖全部', () => {
    expect(askIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('canAskRumor 钱够才行', () => {
    const a = askOf('huolang')!
    expect(canAskRumor('huolang', a.cost)).toBe(true)
    expect(canAskRumor('huolang', Math.max(0, a.cost - 1))).toBe(a.cost === 0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canAskRumor('huolang', bad)).toBe(false)
    }
  })

  it('askLine 含打听文字', () => {
    expect(askLine('huolang')).toContain(askOf('huolang')!.text)
  })
})
