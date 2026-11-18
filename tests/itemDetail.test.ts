import { describe, it, expect } from 'vitest'
import { itemDetail } from '../shared/items'

describe('itemDetail', () => {
  it('消耗品说清效果与量，装备说清部位与加成', () => {
    const heal = itemDetail('jinchuangyao')!
    expect(heal.kindLabel).toBe('消耗品')
    expect(heal.useText).toContain('100')

    const recall = itemDetail('huichengfu')!
    expect(recall.useText).toContain('中心村')

    const weapon = itemDetail('tiejian')!
    expect(weapon.equipText).toContain('兵器')
    expect(weapon.equipText).toContain('武力')
  })

  it('货币与材料有种类名但没有「用」或「穿」的说明', () => {
    const money = itemDetail('wuzhu')!
    expect(money.kindLabel).toBe('货币')
    expect(money.useText).toBe('')
    expect(money.equipText).toBe('')

    const mat = itemDetail('chitiekuang')!
    expect(mat.kindLabel).toBe('材料')
    expect(mat.useText).toBe('')
  })

  it('坏 id 与原型链键返回 null，不抛错', () => {
    expect(itemDetail('nope' as never)).toBeNull()
    expect(itemDetail('toString' as never)).toBeNull()
  })
})
