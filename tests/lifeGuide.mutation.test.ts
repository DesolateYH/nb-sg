import { describe, expect, it } from 'vitest'
import { masteryLine } from '../client/ui/lifeGuide'

// 变异硬化：专精行的「还需」分支从差 1 经验起就必须显示，不能被当成满级。
describe('lifeGuide 变异硬化', () => {
  it('离下一级只差 1 点经验时仍显示「还需 1 经验」，不误报已满级', () => {
    // MASTERY_XP[1] = 40，经验 39 → 1 级，还差 1
    expect(masteryLine(39)).toBe('生活专精 1 级（+0%）· 还需 1 经验')
  })
})
