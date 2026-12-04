import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import type { DungeonRun } from '../shared/dungeonProgress'
import { gradeFor, parTicks, settleDungeon, settlementText, type DungeonSettlement } from '../shared/dungeonSettlement'

const run = (over: Record<string, unknown> = {}): DungeonRun =>
  ({ id: 'zhulin_miyuan', difficulty: 'normal', layer: 1, phase: 'cleared', deaths: 0, ...over }) as unknown as DungeonRun

describe('dungeonSettlement 变异硬化', () => {
  it('竹林 1 层 2 波的标准用时为每波 20 秒 × 2 波 = 40 秒', () => {
    expect(parTicks('zhulin_miyuan')).toBe(TICK_RATE * 40)
  })

  it('零用时零死亡判 S（0 不是坏值）', () => {
    expect(gradeFor(run(), 0)).toBe('S')
  })

  it('半个 tick 的用时仍判 S，不因小于 1 被当成坏值', () => {
    expect(gradeFor(run(), 0.5)).toBe('S')
  })

  it('用时为 NaN 或无穷的结算判 C，不能靠 0 死亡蒙混成 S 或 B', () => {
    expect(gradeFor(run(), Number.NaN)).toBe('C')
    expect(gradeFor(run(), Number.POSITIVE_INFINITY)).toBe('C')
  })

  it('死亡数为小数时向下取整：1.5 次按 1 次计，判 A 而不是 C', () => {
    expect(gradeFor(run({ deaths: 1.5 }), 0)).toBe('A')
  })

  it('死 2 次直接判 C（边界含 2）', () => {
    expect(gradeFor(run({ deaths: 2 }), 0)).toBe('C')
  })

  it('死 1 次且用时在 1.5 倍标准内判 A，恰为 1.5 倍仍是 A', () => {
    const par = parTicks('zhulin_miyuan')
    expect(gradeFor(run({ deaths: 1 }), par * 1.2)).toBe('A')
    expect(gradeFor(run({ deaths: 1 }), par * 1.5)).toBe('A')
  })

  it('空进度不结算，返回 null 而不抛错', () => {
    expect(settleDungeon(null, 0)).toBeNull()
  })

  it('通关结算的五铢与经验按非首通计算：竹林普通 1 层 40 五铢 · 30 经验', () => {
    const s = settleDungeon(run(), 0) as DungeonSettlement
    expect(s.wuzhu).toBe(40)
    expect(s.exp).toBe(30)
  })

  it('结算文本里任一数值非有限就整体给空串，不写出 NaN', () => {
    expect(settlementText({ grade: 'S', wuzhu: Number.NaN, exp: 30, items: [] })).toBe('')
  })
})
