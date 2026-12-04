import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { WORLD_EVENT_SPELL_S } from '../shared/worldEvent'
import { worldEventCountdown } from '../shared/worldEventCountdown'

const PERIOD = TICK_RATE * WORLD_EVENT_SPELL_S

describe('世界事件倒计时变异硬化（worldEventCountdown）', () => {
  it('一场开始时满 420 秒，每过 1 秒减 1，不随半秒四舍五入', () => {
    expect(worldEventCountdown(0)).toBe(420)
    expect(worldEventCountdown(TICK_RATE)).toBe(419)
    expect(worldEventCountdown(TICK_RATE * 10)).toBe(410)
    // 0.5 秒（10 个 tick）时仍是满 420：向下取整，不是四舍五入到 419
    expect(worldEventCountdown(10)).toBe(420)
  })

  it('一场的最后 1 秒显示 1，下一场的开始又回到满 420', () => {
    expect(worldEventCountdown(PERIOD - TICK_RATE)).toBe(1)
    expect(worldEventCountdown(PERIOD)).toBe(WORLD_EVENT_SPELL_S)
  })

  it('负 tick 按一场取模：-1 个 tick 落在上一场最后 1 秒附近，倒计时为 1', () => {
    expect(worldEventCountdown(-1)).toBe(1)
  })

  it('非有限 tick 直接给满额 420，不产出 NaN', () => {
    expect(worldEventCountdown(Number.NaN)).toBe(WORLD_EVENT_SPELL_S)
    expect(worldEventCountdown(Number.POSITIVE_INFINITY)).toBe(WORLD_EVENT_SPELL_S)
  })
})
