import { describe, expect, it } from 'vitest'
import { evasionFromStatuses, accuracyFromStatuses, hitChanceOf, resolveHit } from '../shared/accuracy'

describe('命中/回避变异硬化：非有限读数与守卫', () => {
  it('命中率的无限大精度读数按 0 处理，不得把 Infinity 带进命中率', () => {
    expect(hitChanceOf(Number.POSITIVE_INFINITY, 5)).toBe(hitChanceOf(0, 5))
  })

  it('roll 恰为 0 是合法采样，命中率为正时必中', () => {
    expect(resolveHit(0, 0, 0)).toBe(true)
  })

  it('未知状态 id 直接跳过，不抛错也不计入命中', () => {
    expect(accuracyFromStatuses([{ id: 'nope', remain: 5, mag: 3, stacks: 1 }] as never)).toBe(0)
  })

  it('回避汇总：空项、未知 id、剩余时长为负或为 0 的状态都不计入', () => {
    expect(evasionFromStatuses([null] as never)).toBe(0)
    expect(evasionFromStatuses([{ id: 'nope', remain: 5, mag: 10, stacks: 1 }] as never)).toBe(0)
    expect(evasionFromStatuses([{ id: 'qingling', remain: -1, mag: 10, stacks: 1 }] as never)).toBe(0)
    expect(evasionFromStatuses([{ id: 'qingling', remain: 0, mag: 10, stacks: 1 }] as never)).toBe(0)
    // 对照：剩余时长为正时确实计入
    expect(evasionFromStatuses([{ id: 'qingling', remain: 5, mag: 10, stacks: 1 }] as never)).toBe(10)
  })
})
