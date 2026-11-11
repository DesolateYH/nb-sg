import { describe, it, expect } from 'vitest'
import {
  BANNER_MS, EdgeWatch, ZoneWatch, bannerAlpha, bannerY,
} from '../client/ui/zoneBanner'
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

describe('bannerY 非有限输入', () => {
  it('NaN 视口或底部占用不把位置变成 NaN', () => {
    expect(Number.isFinite(bannerY(NaN))).toBe(true)
    expect(Number.isFinite(bannerY(720, NaN))).toBe(true)
    expect(Number.isFinite(bannerY(NaN, NaN))).toBe(true)
  })
})

describe('非有限帧间隔不伪造进度 —— NaN dt 当 0', () => {
  it('ZoneWatch 喂 NaN 不立即触发，之后满 700ms 才播报', () => {
    const zw = new ZoneWatch()
    expect(zw.step('creek', NaN)).toBeNull()
    expect(zw.step('creek', 100)).toBeNull()
    expect(zw.step('creek', 599)).toBeNull()
    expect(zw.step('creek', 1)).toBe('creek')
  })

  it('EdgeWatch 喂 NaN 不绕过冷却 —— 第二次仍静默', () => {
    const ew = new EdgeWatch()
    expect(ew.step(true, NaN)).toBe(true)
    expect(ew.step(true, NaN)).toBe(false)
    expect(ew.step(true, 0)).toBe(false)
  })

  it('负的 dt 当 0，不倒走进度', () => {
    const zw = new ZoneWatch()
    expect(zw.step('creek', 600)).toBeNull()
    expect(zw.step('creek', -1000)).toBeNull()
    // 若负数倒走，held 回到 0，后面 100 不够；当 0 时 600+100 已满 700
    expect(zw.step('creek', 100)).toBe('creek')
  })
})

describe('bannerAlpha 的非有限输入', () => {
  it('NaN 不透明度为 0 —— 否则坏时钟会把横幅永久画在满值', () => {
    expect(bannerAlpha(NaN)).toBe(0)
  })

  it('正常值行为不动', () => {
    expect(bannerAlpha(0)).toBe(0)
    expect(bannerAlpha(BANNER_MS)).toBe(0)
    expect(bannerAlpha(BANNER_MS / 2)).toBe(1)
    expect(bannerAlpha(120)).toBeCloseTo(120 / BANNER_MS / 0.22, 3)
  })
})
