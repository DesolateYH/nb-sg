import { describe, it, expect } from 'vitest'
import { BUYBACK } from '../shared/npc'
import { ITEMS } from '../shared/items'
import { productValue, healAmountOf } from '../shared/lifeProducts'

// 变异硬化：钉住查表守卫（未知字符串 id 不抛错）以及两处「非有限数」守卫。
// 静态表里的数据都是合法值，所以非有限分支要临时把表项改脏再还原。
type Mutable = Record<string, unknown>

describe('lifeProducts 变异硬化', () => {
  it('未知字符串 id 的回血量为 0，不会因读 ITEMS 上的 undefined 抛错', () => {
    expect(() => healAmountOf('no-such-item')).not.toThrow()
    expect(healAmountOf('no-such-item')).toBe(0)
  })

  it('收购价被脏数据写成 NaN 时 productValue 给 0', () => {
    const table = BUYBACK as unknown as Mutable
    const old = table.huichunsan
    expect(typeof old).toBe('number')
    try {
      table.huichunsan = Number.NaN
      expect(productValue('huichunsan')).toBe(0)
    } finally {
      table.huichunsan = old
    }
  })

  it('回血量被脏数据写成 Infinity 时 healAmountOf 给 0', () => {
    const use = (ITEMS.huichunsan as unknown as { use: Mutable }).use
    const old = use.amount
    expect(typeof old).toBe('number')
    try {
      use.amount = Number.POSITIVE_INFINITY
      expect(healAmountOf('huichunsan')).toBe(0)
    } finally {
      use.amount = old
    }
  })
})
