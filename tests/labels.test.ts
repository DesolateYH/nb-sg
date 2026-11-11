import { describe, it, expect } from 'vitest'
import { LABEL_LINE_H, stackLabels, type LabelBox } from '../client/render/labels'

/** 一只怪的整张掉落表：6 件东西全掉在同一个坐标上（见 killMob） */
function sameSpot(n: number, w = 60): LabelBox[] {
  return Array.from({ length: n }, (_, i) => ({ key: `d${i}`, x: 100, y: 200, w }))
}

function rows(out: Map<string, number>): number[] {
  return [...out.values()].sort((a, b) => a - b)
}

describe('stackLabels', () => {
  it('叠在同一点的标签逐行排开，谁也不压谁', () => {
    const out = stackLabels(sameSpot(6))
    expect(out.size).toBe(6)
    const ys = rows(out)
    expect(new Set(ys).size).toBe(6)
    for (let i = 1; i < ys.length; i++) {
      expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(LABEL_LINE_H)
    }
  })

  it('往上排，不往下 —— 下面是掉落物本体，压住就看不见了', () => {
    const out = stackLabels(sameSpot(4))
    for (const y of out.values()) expect(y).toBeLessThanOrEqual(200)
  })

  it('横向离得够远就留在原来那一行', () => {
    const out = stackLabels([
      { key: 'a', x: 100, y: 200, w: 60 },
      { key: 'b', x: 300, y: 200, w: 60 },
    ])
    expect(out.get('a')).toBe(200)
    expect(out.get('b')).toBe(200)
  })

  it('横向咬在一起就算 x 不同也要排开', () => {
    const out = stackLabels([
      { key: 'a', x: 100, y: 200, w: 60 },
      { key: 'b', x: 130, y: 200, w: 60 },
    ])
    expect(out.get('a')).not.toBe(out.get('b'))
  })

  it('结果只由 key 与坐标决定，与入参顺序无关 —— 否则每帧都在跳', () => {
    const boxes = sameSpot(5)
    const a = stackLabels(boxes)
    const b = stackLabels([...boxes].reverse())
    for (const k of a.keys()) expect(b.get(k)).toBe(a.get(k))
  })

  it('空表不报错', () => {
    expect(stackLabels([]).size).toBe(0)
  })

  it('非有限坐标不当 NaN 漏进排版', () => {
    const out = stackLabels([{ key: 'a', x: NaN, y: NaN, w: NaN }])
    expect(Number.isFinite(out.get('a'))).toBe(true)
  })
})
