import { describe, it, expect } from 'vitest'
import type { ItemId } from '../shared/types'
import { gatherTierLabel } from '../shared/gatherTierLabel'

const ITEMS: ItemId[] = ['zhusun', 'lugen', 'canyu', 'chitiekuang']

describe('采集点档位文案', () => {
  it('档位文案把档名与「采集」拼成一句，供地图/提示复用', () => {
    expect(gatherTierLabel('zhusun')).toContain('一阶')
    expect(gatherTierLabel('chitiekuang')).toContain('四阶')
    for (const item of ITEMS) expect(gatherTierLabel(item)).toContain('采集')
  })

  it('四样东西的档位文案各不相同 —— 图例上一眼分得出档位', () => {
    const labels = ITEMS.map(gatherTierLabel)
    expect(new Set(labels).size).toBe(4)
  })

  it('未知采集物、原型链键与非字符串输入返回空串', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(gatherTierLabel(bad)).toBe('')
    }
  })
})
