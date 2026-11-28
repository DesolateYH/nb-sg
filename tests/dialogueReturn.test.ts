import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  RETURN_LINES, returnLineOf, returnByAbsence, isLongAbsence, returnPeriods,
} from '../shared/dialogue/dialogueReturn'

describe('NPC 回访台词', () => {
  it('每名 NPC 在三个离开时长档都有台词', () => {
    for (const n of NPCS) {
      for (const band of ['short', 'mid', 'long'] as const) {
        expect(RETURN_LINES[n.id][band].length).toBeGreaterThan(0)
      }
    }
  })

  it('returnPeriods 的三档边界递增且覆盖非负域', () => {
    expect(returnPeriods[0].max).toBeLessThan(returnPeriods[1].max)
    expect(returnPeriods[1].max).toBeLessThan(returnPeriods[2].max)
    expect(returnPeriods[2].max).toBe(Infinity)
  })

  it('returnLineOf 按档取句，未知 id / 档给空串', () => {
    expect(returnLineOf('huolang', 'mid')).toBe(RETURN_LINES.huolang.mid)
    expect(returnLineOf('nope', 'mid')).toBe('')
    expect(returnLineOf('toString', 'mid')).toBe('')
    expect(returnLineOf('huolang', 'nope' as any)).toBe('')
    expect(returnLineOf(42, 'mid')).toBe('')
  })

  it('returnByAbsence 离开越久台词越「怨」，坏输入退到最短档', () => {
    const seen = new Set<string>()
    for (const t of [0, 500, 5000]) seen.add(returnByAbsence('huolang', t))
    expect(seen.size).toBe(3)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(returnByAbsence('huolang', bad)).toBe(RETURN_LINES.huolang.short)
    }
  })

  it('恰好 250 tick 仍属最短档（short 上界含端点）', () => {
    expect(returnByAbsence('huolang', 250)).toBe(RETURN_LINES.huolang.short)
    expect(returnByAbsence('huolang', 2500)).toBe(RETURN_LINES.huolang.mid)
  })

  it('isLongAbsence 只认最长档，坏输入为假', () => {
    expect(isLongAbsence(5000)).toBe(true)
    expect(isLongAbsence(0)).toBe(false)
    expect(isLongAbsence(NaN)).toBe(false)
    expect(isLongAbsence(-1)).toBe(false)
  })
})
