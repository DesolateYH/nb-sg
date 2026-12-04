import { describe, expect, it } from 'vitest'
import { sectionTitle } from '../client/ui/sectionTitle'

/** 菜单分区标题后面的计数：一行数字代替逐行去数。 */
describe('sectionTitle（分区标题计数）', () => {
  it('只给数量时写「名称 · N 项」', () => {
    expect(sectionTitle('当前状态', 2)).toBe('当前状态 · 2 项')
    expect(sectionTitle('他卖', 0)).toBe('他卖 · 0 项')
  })

  it('给了总数时写「名称 · 已有/总数」', () => {
    expect(sectionTitle('装备', 2, 3)).toBe('装备 · 2/3')
    expect(sectionTitle('装备', 0, 3)).toBe('装备 · 0/3')
  })

  it('计数不是安全整数或为负时只留名字，不把 NaN 写进标题', () => {
    expect(sectionTitle('装备', NaN, 3)).toBe('装备')
    expect(sectionTitle('装备', 1.5, 3)).toBe('装备')
    expect(sectionTitle('装备', -1, 3)).toBe('装备')
    expect(sectionTitle('当前状态', Infinity)).toBe('当前状态')
  })

  it('已有数超过总数、或总数坏了，只留名字', () => {
    expect(sectionTitle('装备', 4, 3)).toBe('装备')
    expect(sectionTitle('装备', 1, NaN)).toBe('装备')
  })
})
