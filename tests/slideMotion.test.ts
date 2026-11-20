import { describe, expect, it } from 'vitest'
import {
  SLIDE_DURATION_MS, SLIDE_DISTANCE_PX, bubbleMotion, slideEntrance, slideExit,
} from '../client/ui/slideMotion'

/** 提示 / 聊天气泡的滑入滑出：纯数据位移与透明度，可在 node 断言；参数 demo 自创。 */
describe('slideEntrance', () => {
  it('从下方 +distance、透明 0 滑到原位、不透明 1', () => {
    const a = slideEntrance(0)
    expect(a.offsetY).toBeCloseTo(SLIDE_DISTANCE_PX, 6)
    expect(a.alpha).toBe(0)
    const b = slideEntrance(SLIDE_DURATION_MS)
    expect(b.offsetY).toBe(0)
    expect(b.alpha).toBe(1)
  })

  it('按缓出曲线单调收敛，超出时长不再变化', () => {
    const ys = [0, 0.25, 0.5, 1, 2].map((p) => slideEntrance(p * SLIDE_DURATION_MS).offsetY)
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeLessThanOrEqual(ys[i - 1])
    expect(ys[4]).toBe(ys[3])
  })
})

describe('slideExit', () => {
  it('剩余时长充足时在原位不透明；临近消失时向上淡出', () => {
    const hold = slideExit(1000)
    expect(hold.offsetY).toBe(0)
    expect(hold.alpha).toBe(1)
    const mid = slideExit(SLIDE_DURATION_MS / 2)
    expect(mid.offsetY).toBeLessThan(0)
    expect(mid.alpha).toBeGreaterThan(0)
    expect(mid.alpha).toBeLessThan(1)
    const end = slideExit(0)
    expect(end.alpha).toBe(0)
    expect(end.offsetY).toBeCloseTo(-SLIDE_DISTANCE_PX, 6)
  })

  it('负剩余时长夹到终点，不往下掉', () => {
    expect(slideExit(-500).alpha).toBe(0)
    expect(slideExit(-500).offsetY).toBeCloseTo(-SLIDE_DISTANCE_PX, 6)
  })
})

describe('bubbleMotion', () => {
  it('入场段走上滑淡入，静止段在原位，退场段上滑淡出', () => {
    const life = 5000
    const enter = bubbleMotion(50, life)
    expect(enter.offsetY).toBeGreaterThan(0)
    expect(enter.alpha).toBeLessThan(1)
    const hold = bubbleMotion(2000, life)
    expect(hold.offsetY).toBe(0)
    expect(hold.alpha).toBe(1)
    const exit = bubbleMotion(life - 30, life)
    expect(exit.offsetY).toBeLessThan(0)
    expect(exit.alpha).toBeLessThan(1)
  })

  it('坏输入退化为稳定可见的原位值，不产 NaN', () => {
    for (const a of [NaN, Infinity, -Infinity]) {
      const m = bubbleMotion(a, 5000)
      expect(Number.isFinite(m.alpha)).toBe(true)
      expect(Number.isFinite(m.offsetY)).toBe(true)
      expect(m.alpha).toBeGreaterThanOrEqual(0)
      expect(m.alpha).toBeLessThanOrEqual(1)
    }
    expect(bubbleMotion(100, 0)).toEqual({ offsetY: 0, alpha: 1 })
  })
})
