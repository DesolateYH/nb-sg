import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { PETS, petOf, petBond, petLine, hasPet, petIds } from '../shared/npc/npcPet'

describe('NPC 伙伴', () => {
  it('伙伴表覆盖全部 NPC（可为空）', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.prototype.hasOwnProperty.call(PETS, p.id)).toBe(true)
    }
  })

  it('petOf 返回副本或 null，未知给 null', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(petOf(bad)).toBeNull()
      expect(petBond(bad)).toBe(0)
      expect(petLine(bad)).toBe('')
      expect(hasPet(bad)).toBe(false)
    }
    const pet = petOf('huolang')
    if (pet) {
      pet.name = '污染'
      expect(petOf('huolang')!.name).not.toBe('污染')
    }
  })

  it('petBond 与伙伴亲密度一致', () => {
    for (const p of NPC_PROFILES) {
      const pet = petOf(p.id)
      expect(petBond(p.id)).toBe(pet ? pet.bond : 0)
    }
  })

  it('hasPet 与 petOf 一致，petIds 列有伙伴者', () => {
    for (const p of NPC_PROFILES) expect(hasPet(p.id)).toBe(petOf(p.id) !== null)
    for (const id of petIds()) expect(petOf(id)).not.toBeNull()
  })

  it('petLine 含伙伴名', () => {
    const id = petIds()[0]
    expect(petLine(id)).toContain(petOf(id)!.name)
    expect(petLine('nope')).toBe('')
  })
})
