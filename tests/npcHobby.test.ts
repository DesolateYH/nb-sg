import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  HOBBIES, hobbyOf, hobbyLine, isHobby, hobbyCount, hobbyByTemperament,
} from '../shared/npc/npcHobby'

describe('NPC 爱好', () => {
  it('每人都有爱好，由性格派生', () => {
    for (const p of NPC_PROFILES) {
      const list = hobbyOf(p.id)
      expect(list.length).toBeGreaterThan(0)
      expect(list).toEqual(hobbyByTemperament(p.temperament))
    }
  })

  it('hobbyOf 返回副本', () => {
    const list = hobbyOf('huolang')
    list.push('污染')
    expect(hobbyOf('huolang')).not.toContain('污染')
  })

  it('未知 NPC / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hobbyOf(bad)).toEqual([])
      expect(hobbyLine(bad)).toBe('')
      expect(hobbyCount(bad)).toBe(0)
      expect(isHobby(bad, 'x')).toBe(false)
      expect(hobbyByTemperament(bad)).toEqual([])
    }
  })

  it('hobbyCount 与名录长度一致', () => {
    for (const p of NPC_PROFILES) expect(hobbyCount(p.id)).toBe(hobbyOf(p.id).length)
  })

  it('isHobby 只认本人爱好', () => {
    for (const p of NPC_PROFILES) expect(isHobby(p.id, hobbyOf(p.id)[0])).toBe(true)
    expect(isHobby('huolang', 'nope')).toBe(false)
  })

  it('hobbyLine 含爱好词', () => {
    expect(hobbyLine('huolang')).toContain(hobbyOf('huolang')[0])
  })
})
