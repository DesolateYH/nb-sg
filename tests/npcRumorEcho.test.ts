import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { ECHOES, echoOf, echoLine, isEchoing, echoRumors } from '../shared/rumor/npcRumorEcho'

describe('传闻回响', () => {
  it('每条传闻都有回响表', () => {
    for (const id of Object.keys(ECHOES)) {
      expect(Object.keys(ECHOES[id]).length).toBeGreaterThan(0)
      for (const text of Object.values(ECHOES[id])) expect(text.length).toBeGreaterThan(0)
    }
  })

  it('echoOf 双向守门', () => {
    const rumor = echoRumors()[0]
    const who = Object.keys(ECHOES[rumor])[0]
    expect(echoOf(rumor, who)).toBe(ECHOES[rumor][who])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(echoOf(bad, who)).toBe('')
      expect(echoOf(rumor, bad)).toBe('')
      expect(echoLine(bad, who)).toBe('')
      expect(isEchoing(bad, who)).toBe(false)
    }
  })

  it('echoRumors 列全部传闻', () => {
    expect(echoRumors().length).toBe(Object.keys(ECHOES).length)
    for (const id of echoRumors()) expect(NPC_PROFILES.map((p) => p.id)).toContain(Object.keys(ECHOES[id])[0])
  })

  it('isEchoing 只认有回响者', () => {
    const rumor = echoRumors()[0]
    const who = Object.keys(ECHOES[rumor])[0]
    expect(isEchoing(rumor, who)).toBe(true)
    expect(isEchoing(rumor, 'nope')).toBe(false)
  })

  it('echoLine 含回响文字', () => {
    const rumor = echoRumors()[0]
    const who = Object.keys(ECHOES[rumor])[0]
    expect(echoLine(rumor, who)).toContain(ECHOES[rumor][who])
  })
})
