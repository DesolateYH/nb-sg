import { describe, it, expect, vi, afterEach } from 'vitest'
import { stackLabels, type LabelBox } from '../client/render/labels'

/**
 * 性能：stackLabels 先 boxes.map() 出 sanitized 数组，又 [...safeBoxes].sort()
 * 复制一遍才排序。map 的结果本来就是新建的、不需要保留，就地排序即可，
 * 每渲染帧少一次数组分配。用 spy 捕获 map 的返回值与 sort 的 this 比对。
 */
afterEach(() => vi.restoreAllMocks())

const boxes: LabelBox[] = [
  { key: 'b', x: 10, y: 100, w: 20 },
  { key: 'a', x: 10, y: 100, w: 20 },
  { key: 'c', x: 200, y: 50, w: 20 },
]

describe('stackLabels 去掉重复数组拷贝', () => {
  it('排序就发生在 map 产出的那个数组上，不另造一份', () => {
    const origMap = Array.prototype.map
    let mapped: unknown = null
    vi.spyOn(Array.prototype, 'map').mockImplementation(function (this: unknown, ...args: unknown[]) {
      const r = (origMap as (...a: unknown[]) => unknown).apply(this, args)
      if (Array.isArray(r) && r.length === boxes.length) mapped = r
      return r
    } as typeof Array.prototype.map)
    let sortedThis: unknown = null
    const origSort = Array.prototype.sort
    vi.spyOn(Array.prototype, 'sort').mockImplementation(function (this: unknown, ...args: unknown[]) {
      sortedThis = this
      return (origSort as (...a: unknown[]) => unknown).apply(this, args)
    } as typeof Array.prototype.sort)

    const out = stackLabels(boxes)
    const captured = { mapped, sortedThis }
    expect(captured.sortedThis).toBe(captured.mapped)
    expect(out.size).toBe(3)
  })

  it('排版结果与原来一致：同坐标的两块按 key 决定上下', () => {
    const out = stackLabels(boxes)
    expect(out.get('a')).toBe(100)
    expect(out.get('b')).toBe(84)
    expect(out.get('c')).toBe(50)
  })
})
