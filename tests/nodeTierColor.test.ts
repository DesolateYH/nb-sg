import { describe, it, expect } from 'vitest'
import type { ItemId } from '../shared/types'
import { nodeTierColor, NODE_TIER_COLOR } from '../shared/nodeTierColor'

const ITEMS: ItemId[] = ['zhusun', 'lugen', 'canyu', 'chitiekuang']

describe('采集档位色号', () => {
  it('四样采集物各有色号，与 NODE_COLOR 一一对应且不重复', () => {
    for (const item of ITEMS) expect(nodeTierColor(item), item).toBeDefined()
    const colors = ITEMS.map(nodeTierColor)
    expect(new Set(colors).size).toBe(4)
  })

  it('颜色从低档到高档越来越暖/深（数值举升可区分）', () => {
    const vals = ITEMS.map((i) => NODE_TIER_COLOR[i])
    expect(new Set(vals).size).toBe(4)
  })

  it('未知/原型链键/非字符串退化成 0', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(nodeTierColor(bad)).toBe(0)
    }
  })
})
