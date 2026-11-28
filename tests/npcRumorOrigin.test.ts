import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  ORIGINS, originOf, originReliability, originLine, isOrigin, originRumors,
} from '../shared/rumor/npcRumorOrigin'

describe('传闻出处', () => {
  it('每条传闻都有出处，都是有效 NPC', () => {
    const ids = NPC_PROFILES.map((p) => p.id)
    expect(Object.keys(ORIGINS).length).toBeGreaterThan(0)
    for (const id of Object.keys(ORIGINS)) {
      expect(ids).toContain(ORIGINS[id].source)
      expect(ORIGINS[id].place.length).toBeGreaterThan(0)
    }
  })

  it('originOf 返回副本，未知给 null', () => {
    const id = Object.keys(ORIGINS)[0]
    const o = originOf(id)!
    o.place = '污染'
    expect(originOf(id)!.place).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(originOf(bad)).toBeNull()
      expect(originReliability(bad)).toBe(0)
      expect(originLine(bad)).toBe('')
      expect(isOrigin(bad)).toBe(false)
    }
  })

  it('originReliability 在 0..100', () => {
    for (const id of Object.keys(ORIGINS)) {
      expect(originReliability(id)).toBeGreaterThanOrEqual(0)
      expect(originReliability(id)).toBeLessThanOrEqual(100)
    }
  })

  it('originRumors 列全部传闻，isOrigin 守门', () => {
    const ids = originRumors()
    expect(ids.length).toBe(Object.keys(ORIGINS).length)
    for (const id of ids) expect(isOrigin(id)).toBe(true)
    expect(isOrigin('toString')).toBe(false)
  })

  it('originLine 含出处', () => {
    const id = Object.keys(ORIGINS)[0]
    expect(originLine(id)).toContain(ORIGINS[id].place)
  })
})
