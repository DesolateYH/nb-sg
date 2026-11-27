import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  SEASONS, seasonOf, migrationOf, seasonLine, isMigrating, seasonLength,
} from '../shared/behavior/seasonMigration'

describe('NPC 季节迁徙', () => {
  it('四季等长且标签完整', () => {
    expect(SEASONS.length).toBe(4)
    for (const s of SEASONS) expect(s.label.length).toBeGreaterThan(0)
  })

  it('seasonOf 按 tick 落季，周期边界正确', () => {
    const year = seasonLength('huolang')
    expect(seasonOf(0)).toBe(SEASONS[0].id)
    expect(seasonOf(year)).toBe(seasonOf(0))
    expect(seasonOf(year / 4)).toBe(SEASONS[1].id)
  })

  it('坏 tick 退到首季，未知 NPC 空值', () => {
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(seasonOf(bad)).toBe(SEASONS[0].id)
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(migrationOf(bad, 0)).toBeNull()
      expect(seasonLine(bad, 0)).toBe('')
      expect(isMigrating(bad, 0)).toBe(false)
      expect(seasonLength(bad)).toBe(0)
    }
  })

  it('migrationOf 给出该季去处，每季非空', () => {
    for (const p of NPC_PROFILES) {
      for (const s of SEASONS) {
        const m = migrationOf(p.id, SEASONS.indexOf(s) * seasonLength(p.id) / 4)!
        expect(m.place.length).toBeGreaterThan(0)
        expect(m.text.length).toBeGreaterThan(0)
      }
    }
  })

  it('seasonLine 含季节名与去处', () => {
    const line = seasonLine('huolang', 0)
    expect(line).toContain(SEASONS[0].label)
    expect(seasonLine('huolang', 0)).toContain(migrationOf('huolang', 0)!.place)
  })

  it('isMigrating 只认离开原地的季节', () => {
    for (const p of NPC_PROFILES) {
      let any = false
      for (let i = 0; i < 4; i++) {
        if (isMigrating(p.id, i * seasonLength(p.id) / 4)) any = true
      }
      expect(any).toBe(true)
    }
  })
})
