import { describe, it, expect } from 'vitest'
import { gatherLoreOf, allGatherLore, GATHER_ITEMS } from '../shared/world/gatherLore'
import { GATHER_NODES } from '../shared/gather'

describe('gatherLore — 四种采集物的来历', () => {
  it('四种采集物都与真实采集点产出一一对上', () => {
    expect(GATHER_ITEMS.slice().sort()).toEqual(['canyu', 'chitiekuang', 'lugen', 'zhusun'])
    for (const item of GATHER_ITEMS) {
      expect(GATHER_NODES.some((n) => n.item === item)).toBe(true)
      expect(gatherLoreOf(item)).not.toBeNull()
    }
  })

  it('每样有名字与来历，文案互不相同', () => {
    const all = allGatherLore()
    expect(all.length).toBe(4)
    expect(new Set(all.map((l) => l.text)).size).toBe(4)
    expect(all.every((l) => l.name.length > 0 && l.text.length > 0)).toBe(true)
  })

  it('未知 id / 原型键返回 null', () => {
    expect(gatherLoreOf('nope')).toBeNull()
    expect(gatherLoreOf('toString')).toBeNull()
    expect(gatherLoreOf(1)).toBeNull()
  })
})
