import { describe, it, expect } from 'vitest'
import { GATHER_NODES } from '../shared/gather'
import { ringAt } from '../shared/map'
import type { ItemId } from '../shared/types'
import { gatherTierOf, gatherTierName } from '../shared/gatherTier'

const ITEMS: ItemId[] = ['zhusun', 'lugen', 'canyu', 'chitiekuang']

describe('采集点分级', () => {
  it('四种采集物各占一档，从内到外 1..4', () => {
    expect(ITEMS.map(gatherTierOf)).toEqual([1, 2, 3, 4])
  })

  it('档位来自采集点所在带：一档竹林、四档乱石岗', () => {
    for (const item of ITEMS) {
      const node = GATHER_NODES.find((n) => n.item === item)!
      const terrain = ringAt(node.x, node.y)
      const expectTier = { bamboo: 1, creek: 2, ruins: 3, scree: 4 }[terrain]
      expect(gatherTierOf(item), item).toBe(expectTier)
    }
  })

  it('同一种采集物的所有点都在同一带 —— 档位不随点变化', () => {
    for (const item of ITEMS) {
      const terrains = new Set(
        GATHER_NODES.filter((n) => n.item === item).map((n) => ringAt(n.x, n.y)),
      )
      expect(terrains.size, item).toBe(1)
    }
  })

  it('档位名称与档位一一对应，0 与越界给空串', () => {
    expect(ITEMS.map((i) => gatherTierName(gatherTierOf(i)))).toEqual([
      '一阶', '二阶', '三阶', '四阶',
    ])
    expect(gatherTierName(0)).toBe('')
    expect(gatherTierName(5)).toBe('')
    expect(gatherTierName(-1)).toBe('')
  })

  it('未知采集物、原型链键与非字符串输入退化成 0 档', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(gatherTierOf(bad)).toBe(0)
      expect(gatherTierName(bad)).toBe('')
    }
  })
})
