import { describe, expect, it } from 'vitest'
import { refreshCooldownsOnKill, remainingAfterRefresh } from '../shared/cooldown'

describe('冷却刷新变异硬化：脏读数归零', () => {
  it('负 CD 与数字字符串 CD 在未刷新槽位也归零，不原样保留', () => {
    expect(refreshCooldownsOnKill([5, -3], [])).toEqual([5, 0])
    expect(refreshCooldownsOnKill(['7' as never], [])).toEqual([0])
    // 负零也要归为 +0，toEqual 对 ±0 区分
    expect(Object.is(refreshCooldownsOnKill([-0], [])[0], 0)).toBe(true)
  })

  it('剩余 CD 的脏输入归零，负数 CD 不得通过 ratio=0 原样返回', () => {
    expect(remainingAfterRefresh(-4, 0)).toBe(0)
  })
})
