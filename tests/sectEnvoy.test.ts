import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { ENVOYS, envoyOf, envoyLine, envoyRank, isSenior, envoyIds } from '../shared/jianghu/sectEnvoy'

const sects = SECTS.map((s) => s.id)

describe('门派使者', () => {
  it('每派都有使者', () => {
    for (const id of sects) {
      const e = envoyOf(id)!
      expect(e.name.length).toBeGreaterThan(0)
      expect(e.rank).toBeGreaterThan(0)
    }
  })

  it('envoyOf 返回副本，未知给 null', () => {
    const e = envoyOf(sects[0])!
    e.name = '污染'
    expect(envoyOf(sects[0])!.name).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(envoyOf(bad)).toBeNull()
      expect(envoyLine(bad)).toBe('')
      expect(envoyRank(bad)).toBe(0)
      expect(isSenior(bad)).toBe(false)
    }
  })

  it('envoyIds 覆盖全部', () => {
    expect(envoyIds()).toEqual(sects)
  })

  it('envoyRank / isSenior 一致', () => {
    for (const id of sects) expect(envoyRank(id)).toBe(envoyOf(id)!.rank)
    const senior = sects.find((id) => envoyRank(id) >= 3)!
    expect(isSenior(senior)).toBe(true)
    expect(isSenior('nope')).toBe(false)
  })

  it('envoyLine 含使者名', () => {
    expect(envoyLine(sects[0])).toContain(envoyOf(sects[0])!.name)
  })
})
