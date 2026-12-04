import { describe, it, expect } from 'vitest'
import { canGather, canUseTool, toolOf } from '../shared/lifeTools'

// 变异硬化：非字符串的采集物不能被采；非安全整数的专精等级（如 1.5）不能拿来拿工具。
describe('lifeTools 变异硬化', () => {
  it('非字符串的采集物 id 不能被采，即使工具档位够', () => {
    expect(canGather('zhulian', 5)).toBe(false)
    expect(canGather('xuantiegao', null)).toBe(false)
  })

  it('非安全整数的专精等级（1.5）不够拿工具，即使数值上超过工具等级', () => {
    expect(canUseTool(toolOf('zhulian'), 1.5)).toBe(false)
    expect(canUseTool(toolOf('zhulian'), 1)).toBe(true)
  })
})
