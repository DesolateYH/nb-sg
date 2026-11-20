import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import {
  festivalAt, festivalName, festivalExpMul, festivalBountyMul, festivalGatherMul,
  FESTIVAL_IDS, FESTIVAL_CYCLE, FESTIVAL,
} from '../shared/festival'

const SLOT = TICK_RATE * FESTIVAL.slotS
const DOUBLE_EXP_TICK = SLOT * 0.5            // CYCLE[0]
const BOUNTY_TICK = SLOT * 2 + SLOT * 0.5     // CYCLE[2]
const GATHER_TICK = SLOT * 4 + SLOT * 0.5     // CYCLE[4]
const IDLE_TICK = SLOT + SLOT * 0.5           // CYCLE[1] = 空档

describe('限时活动（纯派生）', () => {
  it('坏 tick 没有活动，所有倍率回到 1', () => {
    for (const t of [NaN, Infinity, -Infinity, -1]) {
      expect(festivalAt(t)).toBeNull()
      expect(festivalExpMul(t)).toBe(1)
      expect(festivalBountyMul(t)).toBe(1)
      expect(festivalGatherMul(t)).toBe(1)
    }
  })

  it('一整轮里三类活动都出现，空档没有活动', () => {
    const seen = new Set<string>()
    for (let i = 0; i < FESTIVAL_CYCLE.length; i++) {
      const f = festivalAt(i * SLOT + Math.floor(SLOT * 0.5))
      if (f) seen.add(f.id)
    }
    expect(seen.size).toBe(FESTIVAL_IDS.length)
    expect(festivalAt(IDLE_TICK)).toBeNull()
  })

  it('活动中 id 稳定、剩余秒数递减且为非负整数', () => {
    const a = festivalAt(DOUBLE_EXP_TICK)!
    expect(a.id).toBe('doubleExp')
    expect(a.name.length).toBeGreaterThan(0)
    const b = festivalAt(DOUBLE_EXP_TICK + TICK_RATE * 10)!
    expect(b.id).toBe(a.id)
    expect(b.remainS).toBeLessThan(a.remainS)
    expect(Number.isInteger(b.remainS)).toBe(true)
    expect(b.remainS).toBeGreaterThanOrEqual(0)
  })

  it('倍率只在自己的活动里生效，且中段恰为满值', () => {
    expect(festivalExpMul(DOUBLE_EXP_TICK)).toBe(2)
    expect(festivalBountyMul(BOUNTY_TICK)).toBe(1.5)
    expect(festivalGatherMul(GATHER_TICK)).toBe(2)
    expect(festivalExpMul(BOUNTY_TICK)).toBe(1)
    expect(festivalGatherMul(DOUBLE_EXP_TICK)).toBe(1)
    expect(festivalBountyMul(IDLE_TICK)).toBe(1)
  })

  it('倍率在开场/收尾渐变，换场那一刻连续不跳变', () => {
    const startMul = festivalExpMul(0)
    const justIn = festivalExpMul(Math.floor(TICK_RATE * 0.5))
    expect(startMul).toBe(1)
    expect(justIn).toBeGreaterThan(1)
    expect(justIn).toBeLessThan(2)
    const end = SLOT
    expect(festivalExpMul(end - 1)).toBeGreaterThan(1)
    expect(festivalExpMul(end)).toBe(1)
  })

  it('任何 tick 的倍率都有限且 >= 1；未知 id 的名字退回空串', () => {
    for (let t = 0; t < SLOT * FESTIVAL_IDS.length; t += 97) {
      for (const m of [festivalExpMul(t), festivalBountyMul(t), festivalGatherMul(t)]) {
        expect(Number.isFinite(m)).toBe(true)
        expect(m).toBeGreaterThanOrEqual(1)
      }
    }
    expect(festivalName('nope' as any)).toBe('')
    expect(festivalName('toString' as any)).toBe('')
  })
})
