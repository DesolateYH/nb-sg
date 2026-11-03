import { describe, it, expect } from 'vitest'
import { bannerY } from '../client/ui/zoneBanner'
import { SKILL_BAR_BOTTOM } from '../client/ui/hudLayout'

/**
 * 横幅是两行：主标题 + 下面 26 px 的副题。极矮窗口（120 / 150 px）里
 * 140 的下界会把主标题顶到屏幕外，副题更是整个掉下去 —— 播报等于没播。
 */
describe('bannerY', () => {
  it('极矮窗口下两行横幅的字形都留在屏幕里', () => {
    for (const viewH of [120, 150]) {
      expect(bannerY(viewH), `${viewH}px`).toBeGreaterThanOrEqual(0)
      // 副标题 15px 高、以 bannerY+26 为中心，字形底边还要再往下 7.5px ——
      // 只验中心会漏掉被裁掉的那半个字，这里按 8px 留余量。
      expect(bannerY(viewH) + 26 + 8, `${viewH}px`).toBeLessThanOrEqual(viewH)
    }
  })

  it('正常窗口保持原来的位置 —— 不为了极矮窗口挪动常见尺寸', () => {
    const bottomUsed = SKILL_BAR_BOTTOM + 52
    expect(bannerY(720)).toBe(720 - bottomUsed - 66)
    expect(bannerY(1080)).toBe(1080 - bottomUsed - 66)
  })
})
