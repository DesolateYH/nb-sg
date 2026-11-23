import { describe, expect, it } from 'vitest'
import {
  TAB_DURATION_MS, TAB_SLIDE_PX, tabDirection, tabMotionToken, tabSlideX, tabTransition,
} from '../client/ui/tabMotion'

/** 菜单九页切换的方向、时长与入场位移。纯数据，可在 node 断言；参数 demo 自创。 */
const ORDER = ['char', 'bag', 'skill', 'shop', 'craft', 'bounty', 'travel', 'party', 'sys']

describe('tabDirection', () => {
  it('向后翻页为 +1，向前翻页为 −1', () => {
    expect(tabDirection('char', 'skill', ORDER)).toBe(1)
    expect(tabDirection('sys', 'bag', ORDER)).toBe(-1)
  })

  it('同页为 0', () => {
    expect(tabDirection('bag', 'bag', ORDER)).toBe(0)
  })

  it('未知页签或空顺序表为 0，不抛错', () => {
    expect(tabDirection('char', 'nope', ORDER)).toBe(0)
    expect(tabDirection('nope', 'bag', ORDER)).toBe(0)
    expect(tabDirection('char', 'bag', [])).toBe(0)
    expect(tabDirection('char', 'bag', null as unknown as readonly string[])).toBe(0)
  })
})

describe('tabTransition', () => {
  it('返回方向与默认时长', () => {
    expect(tabTransition('char', 'party', ORDER)).toEqual({ direction: 1, durationMs: TAB_DURATION_MS })
    expect(tabTransition('party', 'char', ORDER).direction).toBe(-1)
  })

  it('时长非正或非有限时退回默认值，不拿到 NaN/0', () => {
    expect(tabTransition('char', 'bag', ORDER, 0).durationMs).toBe(TAB_DURATION_MS)
    expect(tabTransition('char', 'bag', ORDER, -5).durationMs).toBe(TAB_DURATION_MS)
    expect(tabTransition('char', 'bag', ORDER, NaN).durationMs).toBe(TAB_DURATION_MS)
    expect(tabTransition('char', 'bag', ORDER, 250).durationMs).toBe(250)
  })
})

describe('tabSlideX', () => {
  it('入场从位移量收敛到 0，前进从右侧、后退从左侧进入', () => {
    expect(tabSlideX(1, 0)).toBeCloseTo(TAB_SLIDE_PX, 6)
    expect(tabSlideX(1, 1)).toBe(0)
    expect(tabSlideX(-1, 0)).toBeCloseTo(-TAB_SLIDE_PX, 6)
    expect(tabSlideX(-1, 1)).toBe(0)
    expect(tabSlideX(0, 0)).toBe(0)
  })

  it('按缓出曲线单调收敛，不回弹越过终点', () => {
    const xs = [0, 0.25, 0.5, 0.75, 1].map((p) => tabSlideX(1, p))
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeLessThanOrEqual(xs[i - 1])
    expect(xs.every((x) => x >= 0)).toBe(true)
  })

  it('非有限进度夹到起点，非有限距离退化为 0', () => {
    expect(tabSlideX(1, NaN)).toBeCloseTo(TAB_SLIDE_PX, 6)
    expect(tabSlideX(1, 0, NaN)).toBe(0)
    expect(tabSlideX(1, 0.5, Infinity)).toBe(0)
  })
})

describe('tabMotionToken', () => {
  it('同页给 none，前进/后退分别落在 in-right / in-left', () => {
    expect(tabMotionToken(null, 0)).toBe('none')
    expect(tabMotionToken(null, 1)).toBe('in-right-a')
    expect(tabMotionToken(null, -1)).toBe('in-left-a')
  })

  it('连续同向翻页在 a/b 之间翻转，确保 CSS 动画每次重放', () => {
    expect(tabMotionToken('in-right-a', 1)).toBe('in-right-b')
    expect(tabMotionToken('in-right-b', 1)).toBe('in-right-a')
    expect(tabMotionToken('in-left-a', -1)).toBe('in-left-b')
  })

  it('换方向时从新方向的 a 版开始', () => {
    expect(tabMotionToken('in-left-a', 1)).toBe('in-right-a')
    expect(tabMotionToken('in-right-b', -1)).toBe('in-left-a')
  })
})
