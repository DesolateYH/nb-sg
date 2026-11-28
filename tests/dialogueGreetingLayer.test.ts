import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { LAYERS, layerOf, layerLine, layerCount, isWarmLayer, layerIds } from '../shared/dialogueview/dialogueGreetingLayer'

describe('招呼层次', () => {
  it('每人都有招呼层次', () => {
    for (const p of NPC_PROFILES) {
      const list = LAYERS[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const t of list) expect(t.length).toBeGreaterThan(0)
    }
  })

  it('layerOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(layerOf(bad)).toEqual([])
      expect(layerLine(bad)).toBe('')
      expect(layerCount(bad)).toBe(0)
      expect(isWarmLayer(bad)).toBe(false)
    }
    const list = layerOf('huolang')
    list.push('污染')
    expect(layerOf('huolang')).not.toContain('污染')
  })

  it('layerIds 覆盖全部', () => {
    expect(layerIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('layerCount 与名录一致', () => {
    for (const p of NPC_PROFILES) expect(layerCount(p.id)).toBe(LAYERS[p.id].length)
  })

  it('isWarmLayer 只认名单够长者', () => {
    const warm = NPC_PROFILES.find((p) => layerCount(p.id) >= 3)!
    expect(isWarmLayer(warm.id)).toBe(true)
    expect(isWarmLayer('nope')).toBe(false)
    expect(layerLine('huolang').length).toBeGreaterThan(0)
  })
})
