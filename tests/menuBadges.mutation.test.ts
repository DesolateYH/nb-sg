import { describe, expect, it } from 'vitest'
import type { BagSummary } from '../client/ui/bagInfo'
import { bagFullBadgeOf } from '../client/ui/menuBadges'

// 变异硬化：背包满包角标的空输入守卫、容量为 0 不算满、容量为 1 时用满即亮。
describe('menuBadges 变异硬化', () => {
  it('空输入不亮角标，也不抛错', () => {
    expect(bagFullBadgeOf(null as unknown as BagSummary)).toBe(false)
  })

  it('容量为 0 的背包不算满（0 >= 0 不是满包）', () => {
    expect(bagFullBadgeOf({ total: 0, used: 0 } as BagSummary)).toBe(false)
  })

  it('容量为 1 且用满时亮角标', () => {
    expect(bagFullBadgeOf({ total: 1, used: 1 } as BagSummary)).toBe(true)
  })
})
