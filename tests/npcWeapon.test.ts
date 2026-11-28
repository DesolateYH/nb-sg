import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { WEAPONS, weaponOf, weaponName, weaponPower, isBlade, weaponIds } from '../shared/npc/npcWeapon'

describe('NPC 随身兵器', () => {
  it('每人都有兵器，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const w = weaponOf(p.id)!
      expect(w.id.length).toBeGreaterThan(0)
      expect(w.name.length).toBeGreaterThan(0)
      expect(w.power).toBeGreaterThan(0)
    }
  })

  it('weaponOf 返回副本，未知给 null', () => {
    const w = weaponOf('huolang')!
    w.name = '污染'
    expect(weaponOf('huolang')!.name).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(weaponOf(bad)).toBeNull()
      expect(weaponName(bad)).toBe('')
      expect(weaponPower(bad)).toBe(0)
      expect(isBlade(bad)).toBe(false)
    }
  })

  it('weaponName / weaponPower 与兵器一致', () => {
    for (const p of NPC_PROFILES) {
      expect(weaponName(p.id)).toBe(weaponOf(p.id)!.name)
      expect(weaponPower(p.id)).toBe(weaponOf(p.id)!.power)
    }
  })

  it('weaponIds 列全部兵器 id，互不相同', () => {
    const ids = weaponIds()
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain(weaponOf('huolang')!.id)
  })

  it('isBlade 只认刀剑类', () => {
    expect(isBlade('tiejiang')).toBe(true)
    expect(isBlade('nope')).toBe(false)
  })
})
