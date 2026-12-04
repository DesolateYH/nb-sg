import { describe, expect, it } from 'vitest'
import { stackLabels, type LabelBox } from '../client/render/labels'

describe('labels 变异硬化：守门与边界', () => {
  it('行高为 0、负数或无限时退化为默认行高，排版结果与默认一致', () => {
    const boxes: LabelBox[] = [
      { key: 'a', x: 0, y: 100, w: 20 },
      { key: 'b', x: 0, y: 100, w: 20 },
    ]
    const base = stackLabels(boxes)
    expect(base.get('b')).toBe(100 - 16)
    expect(stackLabels(boxes, 0)).toEqual(base)
    expect(stackLabels(boxes, -16)).toEqual(base)
    expect(stackLabels(boxes, Infinity)).toEqual(base)
  })

  it('负宽度夹成 0，不会把相邻标签的咬字判定放宽', () => {
    const out = stackLabels([
      { key: 'a', x: 0, y: 100, w: 0 },
      { key: 'b', x: 3, y: 100, w: -10 },
    ])
    // 负宽度按 0 算：3 < 0/2 + 间隙 4，仍然咬字，b 应被顶上一行
    expect(out.get('b')).toBe(84)
  })

  it('横向恰好隔着间隙的两块不算咬字，留在原来那一行', () => {
    // |x 差| = 4 = 0/2 + LABEL_GAP，严格小于才算咬字
    const out = stackLabels([
      { key: 'a', x: 0, y: 100, w: 0 },
      { key: 'b', x: 4, y: 100, w: 0 },
    ])
    expect(out.get('b')).toBe(100)
  })
})
