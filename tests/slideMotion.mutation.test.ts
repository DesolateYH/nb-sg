import { describe, expect, it } from 'vitest'
import { bubbleMotion, slideEntrance, slideExit } from '../client/ui/slideMotion'

/** 变异硬化：入场/退场窗口的边界与先后次序、非有限时间的退化方向。 */
describe('slideMotion 变异硬化', () => {
  it('入场窗口跨过半程仍是入场（不能被提前切到静止）', () => {
    const r = bubbleMotion(200, 1000)
    expect(r).toEqual(slideEntrance(200))
    expect(r.alpha).toBeGreaterThan(0)
    expect(r.alpha).toBeLessThan(1)
  })

  it('寿命很短时入场优先于退场，两段重叠时按入场计算', () => {
    const r = bubbleMotion(100, 300)
    expect(r).toEqual(slideEntrance(100))
    expect(r).not.toEqual(slideExit(200))
  })

  it('非有限的存在时长 Infinity 退化为原位不透明，不进入退场', () => {
    expect(bubbleMotion(Infinity, 1000)).toEqual({ offsetY: 0, alpha: 1 })
  })

  it('非有限的已过时长退化为入场起点（下方 10px、透明），不按满值算', () => {
    expect(slideEntrance(Infinity)).toEqual({ offsetY: 10, alpha: 0 })
    expect(slideExit(Infinity)).toEqual({ offsetY: -10, alpha: 0 })
  })
})
