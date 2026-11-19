import { describe, it, expect } from 'vitest'
import { craftMissingText, recipeOf } from '../shared/craft'

describe('craftMissingText', () => {
  it('把所有缺的材料一次列全，而不只是第一种', () => {
    const r = recipeOf('chitiezhongjian')!
    const text = craftMissingText(r, [
      { itemId: 'chitiekuang', count: 4 }, // 需 6，缺 2
      { itemId: 'dongwupi', count: 1 },     // 需 3，缺 2
      { itemId: 'canyu', count: 2 },        // 需 2，够
    ])
    expect(text).toContain('赤铁矿不够，还差 2')
    expect(text).toContain('动物皮不够，还差 2')
    expect(text).not.toContain('残玉')
  })

  it('只缺一种时保留「还差 1」的原说法，既有断言不破', () => {
    const r = recipeOf('chitiezhongjian')!
    const text = craftMissingText(r, [
      { itemId: 'chitiekuang', count: 5 },
      { itemId: 'dongwupi', count: 3 },
      { itemId: 'canyu', count: 2 },
    ])
    expect(text).toBe('赤铁矿不够，还差 1')
  })

  it('负数格与 countOf 同口径：不把负库存洗成 0 而漏报缺口', () => {
    const r = recipeOf('chitiezhongjian')!
    const text = craftMissingText(r, [
      { itemId: 'chitiekuang', count: 10 },
      { itemId: 'chitiekuang', count: -5 }, // countOf 口径下实存 5，仍缺 1
      { itemId: 'dongwupi', count: 3 },
      { itemId: 'canyu', count: 2 },
    ])
    expect(text).toBe('赤铁矿不够，还差 1')
  })

  it('料齐或坏输入返回空串，不报一句骗人的话', () => {
    const r = recipeOf('chitiezhongjian')!
    expect(craftMissingText(r, [
      { itemId: 'chitiekuang', count: 6 },
      { itemId: 'dongwupi', count: 3 },
      { itemId: 'canyu', count: 2 },
    ])).toBe('')
    expect(craftMissingText(r, null)).not.toBe('')
    expect(craftMissingText(null as never, [])).toBe('')
  })
})
