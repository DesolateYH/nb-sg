import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  FAREWELLS, farewellOf, farewellByTalks, farewellLine, farewellTag,
} from '../shared/dialogue/dialogueFarewell'

describe('NPC 告别语', () => {
  it('每名 NPC 有三个阶段的告别语', () => {
    for (const n of NPCS) {
      for (const tier of ['cold', 'warm', 'trusted'] as const) {
        expect(FAREWELLS[n.id][tier].length).toBeGreaterThan(0)
      }
    }
  })

  it('farewellOf 按阶段取句，未知 id / 阶段给空串', () => {
    expect(farewellOf('huolang', 'warm')).toBe(FAREWELLS.huolang.warm)
    expect(farewellOf('nope', 'warm')).toBe('')
    expect(farewellOf('toString', 'warm')).toBe('')
    expect(farewellOf('huolang', 'nope' as any)).toBe('')
    expect(farewellOf(42, 'warm')).toBe('')
  })

  it('farewellByTalks 交谈越多越热情，三个阶段都能取到', () => {
    const seen = new Set<string>()
    for (const talks of [0, 5, 12]) seen.add(farewellByTalks('huolang', talks))
    expect(seen.size).toBe(3)
    expect(farewellByTalks('nope', 12)).toBe('')
  })

  it('farewellByTalks 坏输入退到最冷阶段', () => {
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      expect(farewellByTalks('huolang', bad)).toBe(FAREWELLS.huolang.cold)
    }
  })

  it('farewellLine 含姓名与告别语', () => {
    const line = farewellLine('tiejiang', 0)
    expect(line).toContain(NPCS.find((n) => n.id === 'tiejiang')!.name)
    expect(farewellLine('nope', 0)).toBe('')
  })

  it('farewellTag 返回阶段标签', () => {
    expect(farewellTag('trusted')).toBe('信赖')
    expect(farewellTag('nope' as any)).toBe('')
  })
})
