import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  PRESS_FEEDBACK_MS, feedbackState, pressScale,
} from '../client/ui/buttonFeedback'

/** 按钮按下/悬停反馈的纯数据：状态裁决与按下回弹曲线；参数 demo 自创。 */
describe('feedbackState', () => {
  it('按下优先于悬停，其次悬停，最后空闲', () => {
    expect(feedbackState(true, true)).toBe('press')
    expect(feedbackState(false, true)).toBe('press')
    expect(feedbackState(true, false)).toBe('hover')
    expect(feedbackState(false, false)).toBe('idle')
  })
})

describe('pressScale', () => {
  it('按下瞬间缩到 0.94，按回弹曲线恢复到 1', () => {
    expect(pressScale(0)).toBeCloseTo(0.94, 6)
    expect(pressScale(PRESS_FEEDBACK_MS)).toBe(1)
    expect(pressScale(PRESS_FEEDBACK_MS / 2)).toBeGreaterThan(0.94)
    expect(pressScale(PRESS_FEEDBACK_MS / 2)).toBeLessThan(1)
  })

  it('超出时长保持 1，不回弹过头', () => {
    expect(pressScale(PRESS_FEEDBACK_MS * 3)).toBe(1)
    for (const t of [0, 30, 60, 90, 120, 500]) {
      const s = pressScale(t)
      expect(s).toBeGreaterThanOrEqual(0.94)
      expect(s).toBeLessThanOrEqual(1)
    }
  })

  it('坏输入退化为 1，不产 NaN', () => {
    for (const t of [NaN, Infinity, -Infinity, -10]) expect(pressScale(t)).toBe(1)
  })
})

describe('CSS 与纯函数保持一致', () => {
  it('index.html 的按下过渡时长等于 PRESS_FEEDBACK_MS', () => {
    const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
    expect(html).toContain(`transition: transform ${PRESS_FEEDBACK_MS}ms`)
  })
})
