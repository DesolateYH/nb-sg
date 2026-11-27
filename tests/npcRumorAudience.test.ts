import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { AUDIENCE, audienceOf, hears, audienceLine, audienceCount, audienceRumors } from '../shared/rumor/npcRumorAudience'

const ids = NPC_PROFILES.map((p) => p.id)

describe('传闻听众', () => {
  it('每条传闻都有听众，都是有效 NPC', () => {
    expect(Object.keys(AUDIENCE).length).toBeGreaterThan(0)
    for (const id of Object.keys(AUDIENCE)) {
      expect(AUDIENCE[id].length).toBeGreaterThan(0)
      for (const who of AUDIENCE[id]) expect(ids).toContain(who)
    }
  })

  it('audienceOf 返回副本，未知给空', () => {
    const id = audienceRumors()[0]
    const list = audienceOf(id)
    expect(list).toEqual(AUDIENCE[id])
    list.push('污染')
    expect(audienceOf(id)).not.toContain('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(audienceOf(bad)).toEqual([])
      expect(audienceLine(bad)).toBe('')
      expect(audienceCount(bad)).toBe(0)
      expect(hears(bad, ids[0])).toBe(false)
    }
  })

  it('hears 只认真实听众', () => {
    const id = audienceRumors()[0]
    expect(hears(id, AUDIENCE[id][0])).toBe(true)
    expect(hears(id, 'nope')).toBe(false)
    expect(hears(id, 42)).toBe(false)
  })

  it('audienceCount / audienceRumors 一致', () => {
    for (const id of audienceRumors()) expect(audienceCount(id)).toBe(AUDIENCE[id].length)
  })

  it('audienceLine 含听众', () => {
    const id = audienceRumors()[0]
    expect(audienceLine(id)).toContain(AUDIENCE[id][0])
  })
})
