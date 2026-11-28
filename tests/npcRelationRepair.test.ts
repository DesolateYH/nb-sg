import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { REPAIR, repairOf, repairCost, repairLine, canRepair, repairIds } from '../shared/social/npcRelationRepair'

describe('关系修复', () => {
  it('每人都有修复条件', () => {
    for (const p of NPC_PROFILES) {
      const r = repairOf(p.id)!
      expect(r.cost).toBeGreaterThan(0)
      expect(r.text.length).toBeGreaterThan(0)
    }
  })

  it('repairOf 返回副本，未知给 null', () => {
    const r = repairOf('huolang')!
    r.text = '污染'
    expect(repairOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(repairOf(bad)).toBeNull()
      expect(repairCost(bad)).toBe(0)
      expect(repairLine(bad)).toBe('')
      expect(canRepair(bad, 100)).toBe(false)
    }
  })

  it('repairIds 覆盖全部', () => {
    expect(repairIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('canRepair 好感够才修', () => {
    const r = repairOf('huolang')!
    expect(canRepair('huolang', r.cost)).toBe(true)
    expect(canRepair('huolang', r.cost - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canRepair('huolang', bad)).toBe(false)
    }
  })

  it('repairLine 含修复文案', () => {
    expect(repairLine('huolang')).toContain(repairOf('huolang')!.text)
  })
})
