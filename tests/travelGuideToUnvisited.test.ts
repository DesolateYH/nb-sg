import { describe, it, expect } from 'vitest'
import { guideToUnvisited } from '../shared/travel'
import { WAYSTATIONS } from '../shared/waystation'

describe('下一座未踏勘驿站引导 guideToUnvisited', () => {
  it('返回离玩家最近的未踏勘驿站，带距离与方位', () => {
    const w = WAYSTATIONS[1] // xigu1
    const g = guideToUnvisited(w.x, w.y, ['cun'])
    expect(g).not.toBe(null)
    expect(g!.id).toBe(w.id)
    expect(g!.distance).toBe(0)
    expect(typeof g!.bearing).toBe('string')
  })

  it('站在中心村时，最近未踏勘驿站不是中心村本身', () => {
    const g = guideToUnvisited(4970, 4800, ['cun'])
    expect(g).not.toBe(null)
    expect(g!.id).not.toBe('cun')
    expect(g!.distance).toBeGreaterThan(0)
  })

  it('visited 里已踏勘的驿站不会被选为下一步', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    expect(guideToUnvisited(0, 0, all)).toBe(null)
  })

  it('脏 visited（非数组/原型键/非字符串）按空集合处理', () => {
    const g = guideToUnvisited(4970, 4800, null as unknown as string[])
    expect(g).not.toBe(null)
    const g2 = guideToUnvisited(4970, 4800, ['__proto__', 42 as unknown as string] as string[])
    expect(g2).not.toBe(null)
  })

  it('非有限坐标返回 null', () => {
    expect(guideToUnvisited(NaN, 0, [])).toBe(null)
    expect(guideToUnvisited(0, Infinity, [])).toBe(null)
    expect(guideToUnvisited(null as unknown as number, 0, [])).toBe(null)
  })

  it('距离是有限正数，方位非空', () => {
    const g = guideToUnvisited(4970, 4800, ['cun'])!
    expect(Number.isFinite(g.distance)).toBe(true)
    expect(g.distance).toBeGreaterThanOrEqual(0)
    expect(g.bearing.length).toBeGreaterThan(0)
  })
})
