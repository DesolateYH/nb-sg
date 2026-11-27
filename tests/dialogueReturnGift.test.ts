import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { RETURN_GIFTS, returnGiftOf, returnGiftLine, returnGiftValue, isPartingGift, returnGiftIds } from '../shared/dialogueview/dialogueReturnGift'

describe('回访礼', () => {
  it('每人都有回访礼', () => {
    for (const p of NPC_PROFILES) {
      const g = returnGiftOf(p.id)!
      expect(g.text.length).toBeGreaterThan(0)
      expect(g.value).toBeGreaterThan(0)
    }
  })

  it('returnGiftOf 返回副本，未知给 null', () => {
    const g = returnGiftOf('huolang')!
    g.text = '污染'
    expect(returnGiftOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(returnGiftOf(bad)).toBeNull()
      expect(returnGiftLine(bad)).toBe('')
      expect(returnGiftValue(bad)).toBe(0)
      expect(isPartingGift(bad)).toBe(false)
    }
  })

  it('returnGiftIds 覆盖全部', () => {
    expect(returnGiftIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('returnGiftValue / isPartingGift 一致', () => {
    for (const p of NPC_PROFILES) expect(returnGiftValue(p.id)).toBe(returnGiftOf(p.id)!.value)
    const precious = NPC_PROFILES.find((p) => returnGiftValue(p.id) >= 8)!
    expect(isPartingGift(precious.id)).toBe(true)
    expect(isPartingGift('nope')).toBe(false)
  })

  it('returnGiftLine 含礼物文字', () => {
    expect(returnGiftLine('huolang')).toContain(returnGiftOf('huolang')!.text)
  })
})
