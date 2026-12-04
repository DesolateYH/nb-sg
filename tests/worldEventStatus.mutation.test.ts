import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { WORLD_EVENT_SPELL_S } from '../shared/worldEvent'
import { worldEventRemainS, worldEventStatusText } from '../shared/worldEventStatus'

const PERIOD = TICK_RATE * WORLD_EVENT_SPELL_S

describe('世界事件状态行变异硬化（worldEventStatus）', () => {
  it('状态行格式被钉住：事件名 · 剩 N 秒', () => {
    expect(worldEventStatusText(0)).toBe('太平无事 · 剩 420 秒')
    expect(worldEventStatusText(PERIOD)).toBe('商队过境 · 剩 420 秒')
    expect(worldEventStatusText(PERIOD + TICK_RATE)).toBe('商队过境 · 剩 419 秒')
  })

  it('剩余秒数按整秒向下取整：0.5 秒时仍显示 420', () => {
    expect(worldEventRemainS(10)).toBe(420)
    expect(worldEventRemainS(TICK_RATE * 10)).toBe(410)
  })

  it('一场最后 1 秒显示剩 1，负 tick 按一场取模', () => {
    expect(worldEventRemainS(PERIOD - TICK_RATE)).toBe(1)
    expect(worldEventRemainS(-1)).toBe(1)
  })

  it('非有限 tick：剩余秒数满额、状态行没有 NaN 或 undefined', () => {
    expect(worldEventRemainS(Number.NaN)).toBe(WORLD_EVENT_SPELL_S)
    const text = worldEventStatusText(Number.NaN)
    expect(text).toBe('太平无事 · 剩 420 秒')
    expect(text).not.toMatch(/NaN|undefined/)
  })
})
