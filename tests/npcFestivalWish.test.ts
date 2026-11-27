import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { FESTIVAL_IDS } from '../shared/festival'
import {
  WISHES, wishOf, wishLine, wishCount, isWish, wishFestivals,
} from '../shared/npc/npcFestivalWish'

describe('NPC 节庆祝愿', () => {
  it('每人每节都有祝愿', () => {
    for (const p of NPC_PROFILES) {
      for (const f of FESTIVAL_IDS) expect(wishOf(p.id, f).length).toBeGreaterThan(0)
    }
  })

  it('wishOf 双向守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(wishOf(bad, FESTIVAL_IDS[0])).toBe('')
      expect(wishLine(bad, FESTIVAL_IDS[0])).toBe('')
      expect(wishCount(bad)).toBe(0)
      expect(isWish(bad, 'x')).toBe(false)
      expect(wishFestivals(bad)).toEqual([])
    }
    expect(wishOf('huolang', 'nope')).toBe('')
  })

  it('wishFestivals 列全部节庆', () => {
    for (const p of NPC_PROFILES) expect(wishFestivals(p.id)).toEqual(FESTIVAL_IDS.slice())
  })

  it('wishCount 与节庆数一致', () => {
    for (const p of NPC_PROFILES) expect(wishCount(p.id)).toBe(FESTIVAL_IDS.length)
  })

  it('isWish / wishLine 守门', () => {
    const f = FESTIVAL_IDS[0]
    expect(isWish('huolang', wishOf('huolang', f))).toBe(true)
    expect(isWish('huolang', 'nope')).toBe(false)
    expect(wishLine('huolang', f)).toContain(wishOf('huolang', f))
  })
})
