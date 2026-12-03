import { describe, expect, it } from 'vitest'
import { PLOT_COLS, PLOT_ROWS, plotLabel } from '../shared/homestead/plotLabel'

describe('homesteadPlotLabel 地块门牌', () => {
  it('左上角为甲1，列用天干字、行从 1 数起', () => {
    expect(plotLabel(0, 0)).toBe('甲1')
    expect(plotLabel(2, 4)).toBe('丙5')
  })

  it('最后一列、最后一行仍能给出门牌', () => {
    expect(plotLabel(PLOT_COLS - 1, PLOT_ROWS - 1)).not.toBe('')
  })

  it('越界、负数、小数或非有限坐标给空串', () => {
    expect(plotLabel(-1, 0)).toBe('')
    expect(plotLabel(PLOT_COLS, 0)).toBe('')
    expect(plotLabel(0, PLOT_ROWS)).toBe('')
    expect(plotLabel(1.5, 0)).toBe('')
    expect(plotLabel(0, Number.NaN)).toBe('')
  })

  it('同一格两次调用结果一致，不同格门牌互不相同', () => {
    const seen = new Set<string>()
    for (let gx = 0; gx < PLOT_COLS; gx++) {
      for (let gy = 0; gy < PLOT_ROWS; gy++) seen.add(plotLabel(gx, gy))
    }
    expect(seen.size).toBe(PLOT_COLS * PLOT_ROWS)
    expect(plotLabel(3, 3)).toBe(plotLabel(3, 3))
  })
})
