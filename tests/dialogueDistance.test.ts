import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  DISTANCES, distanceOf, distanceText, isTooClose, distanceLine, distanceRelations,
} from '../shared/dialogueview/dialogueDistance'

describe('对话距离感', () => {
  it('每人都有距离表，距离为非负整数', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.keys(DISTANCES[p.id]).length).toBeGreaterThan(0)
      for (const v of Object.values(DISTANCES[p.id])) {
        expect(Number.isInteger(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('距离随交情拉近', () => {
    const rel = distanceRelations('huolang')
    expect(rel).toContain('stranger')
    expect(rel).toContain('trusted')
    expect(distanceOf('huolang', 'trusted')).toBeLessThan(distanceOf('huolang', 'stranger'))
  })

  it('未知 NPC / 关系守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(distanceOf(bad, 'stranger')).toBe(0)
      expect(distanceText(bad, 'stranger')).toBe('')
      expect(isTooClose(bad, 'stranger', 0)).toBe(false)
      expect(distanceLine(bad, 'stranger')).toBe('')
      expect(distanceRelations(bad)).toEqual([])
    }
    expect(distanceOf('huolang', 'nope')).toBe(0)
  })

  it('isTooClose 按实际距离判断', () => {
    const d = distanceOf('huolang', 'stranger')
    expect(isTooClose('huolang', 'stranger', d - 1)).toBe(true)
    expect(isTooClose('huolang', 'stranger', d)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isTooClose('huolang', 'stranger', bad)).toBe(false)
    }
  })

  it('原型链键作为关系时不泄漏继承成员', () => {
    for (const key of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(distanceText('huolang', key)).toBe('')
    }
  })

  it('distanceText / distanceLine 非空', () => {
    expect(distanceText('huolang', 'stranger').length).toBeGreaterThan(0)
    expect(distanceLine('huolang', 'trusted').length).toBeGreaterThan(0)
  })
})
