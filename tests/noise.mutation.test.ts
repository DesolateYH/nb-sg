import { describe, expect, it } from 'vitest'
import { cellFalloff } from '../client/render/noise'

describe('noise 变异硬化：cellFalloff 的半径守门与非有限守门', () => {
  it('斑心处权重为 1', () => {
    expect(cellFalloff(0, 0, 5, 5)).toBe(1)
  })

  it('任一轴半径为 0 或负数时返回 0，不除零产出 NaN', () => {
    expect(cellFalloff(0, 0, 0, 5)).toBe(0)
    expect(cellFalloff(0, 0, 5, 0)).toBe(0)
    expect(cellFalloff(0, 0, -1, 5)).toBe(0)
    expect(cellFalloff(0, 0, 5, -1)).toBe(0)
  })

  it('dx 或 dy 任一非有限都返回 0，不把 NaN 权重传给下游', () => {
    expect(cellFalloff(NaN, 0, 5, 5)).toBe(0)
    expect(cellFalloff(0, NaN, 5, 5)).toBe(0)
    expect(cellFalloff(Infinity, 0, 5, 5)).toBe(0)
    expect(cellFalloff(0, -Infinity, 5, 5)).toBe(0)
  })
})
