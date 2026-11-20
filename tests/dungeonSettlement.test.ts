import { describe, it, expect } from 'vitest'
import {
  gradeFor, parTicks, settleDungeon, settlementText,
} from '../shared/dungeonSettlement'
import { TICK_RATE } from '../shared/constants'
import type { DungeonRun } from '../shared/dungeonProgress'

const run = (over: Partial<DungeonRun> = {}): DungeonRun => ({
  id: 'zhulin_miyuan', difficulty: 'normal', phase: 'cleared',
  layer: 1, wave: 2, ...over,
})

describe('副本结算评级', () => {
  it('无死亡且快 → S；慢或死过 → 降档', () => {
    const fast = parTicks('zhulin_miyuan')
    expect(gradeFor(run({ deaths: 0 }), fast)).toBe('S')
    expect(gradeFor(run({ deaths: 0 }), fast * 2)).toBe('B')
    expect(gradeFor(run({ deaths: 2 }), fast)).not.toBe('S')
  })

  it('坏输入不崩，给最低档', () => {
    expect(gradeFor(run(), NaN)).toBeTruthy()
    expect(gradeFor(null as never, 0)).toBe('C')
  })

  it('死亡数脏值（NaN / 无穷 / 负）不误判成零死亡拿 S', () => {
    for (const deaths of [NaN, Infinity, -1]) {
      expect(gradeFor(run({ deaths }), 0)).toBe('C')
    }
  })

  it('parTicks 与层数波次正相关，坏副本给正数', () => {
    expect(parTicks('luanshi_shenyuan')).toBeGreaterThan(parTicks('zhulin_miyuan'))
    expect(parTicks('nope' as never)).toBeGreaterThan(0)
    expect(parTicks('zhulin_miyuan')).toBeGreaterThan(TICK_RATE)
  })

  it('settleDungeon 产出奖励与评级；未通关不结算', () => {
    const s = settleDungeon(run(), parTicks('zhulin_miyuan'))
    expect(s).not.toBeNull()
    expect(s!.wuzhu).toBeGreaterThan(0)
    expect(s!.grade).toBe('S')
    expect(settleDungeon(run({ phase: 'running' }), 0)).toBeNull()
    expect(settleDungeon(run({ phase: 'failed' }), 0)).toBeNull()
  })

  it('settlementText 含评级与奖励，坏结算给空串', () => {
    const s = settleDungeon(run(), parTicks('zhulin_miyuan'))!
    expect(settlementText(s)).toContain(s.grade)
    expect(settlementText(s)).toMatch(/五铢/)
    expect(settlementText(null as never)).toBe('')
  })
})
