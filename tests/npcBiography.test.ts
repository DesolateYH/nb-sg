import { describe, it, expect } from 'vitest'
import { bioOf, allBios, BIOS } from '../shared/world/npcBiography'
import { NPCS } from '../shared/npc'

describe('npcBiography — NPC 人物小传', () => {
  it('三名村 NPC 各有小传，名字与真实 NPC 一致', () => {
    expect(BIOS.length).toBe(NPCS.length)
    for (const npc of NPCS) {
      const b = bioOf(npc.id)
      expect(b).not.toBeNull()
      expect(b!.name).toBe(npc.name)
      expect(b!.origin.length).toBeGreaterThan(0)
    }
  })

  it('来历与近况文案互不相同', () => {
    const all = allBios()
    expect(new Set(all.map((b) => b.origin)).size).toBe(3)
    expect(new Set(all.map((b) => b.current)).size).toBe(3)
  })

  it('未知 id / 原型键返回 null', () => {
    expect(bioOf('nope')).toBeNull()
    expect(bioOf('toString')).toBeNull()
    expect(bioOf(1)).toBeNull()
  })
})
