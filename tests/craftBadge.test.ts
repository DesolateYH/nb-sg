import { describe, expect, it } from 'vitest'
import { craftBadgeOf } from '../client/ui/menuBadges'

/**
 * 打造页角标。原来只有悬赏和组队有红点 —— 站在铁匠炉前、包里够料够钱时
 * 能造东西这件事，不翻到那一页就完全不知道。角标只提示「这一页现在有事」。
 */

describe('craftBadgeOf', () => {
  it('能造至少一件时给红点', () => {
    expect(craftBadgeOf(1)).toBe(true)
    expect(craftBadgeOf(3)).toBe(true)
  })

  it('一件都造不了 / 坏读数不给红点', () => {
    expect(craftBadgeOf(0)).toBe(false)
    expect(craftBadgeOf(-1)).toBe(false)
    expect(craftBadgeOf(NaN)).toBe(false)
    expect(craftBadgeOf(Infinity)).toBe(false)
  })
})
