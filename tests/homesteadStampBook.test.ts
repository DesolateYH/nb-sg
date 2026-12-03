import { describe, expect, it } from 'vitest'
import { stampBook, VISIT_STAMP_TIERS } from '../shared/homestead/stampBook'

describe('homesteadStampBook 访客印章册', () => {
  it('没有拜访过任何人时是空册，并告诉玩家下一档差几家', () => {
    expect(stampBook([])).toEqual({
      count: 0,
      title: '空册',
      nextTitle: '初访',
      toNext: 1,
    })
  })

  it('按不同主人计数，同一主人只算一枚', () => {
    const b = stampBook(['a', 'a', 'b'])
    expect(b.count).toBe(2)
    expect(b.title).toBe('初访')
    expect(b.nextTitle).toBe('常客')
    expect(b.toNext).toBe(1)
  })

  it('空串、非字符串的主人 id 不计数', () => {
    expect(stampBook(['a', '', null, 3, 'c']).count).toBe(2)
  })

  it('到达最高档后没有下一档', () => {
    const six = ['1', '2', '3', '4', '5', '6']
    expect(stampBook(six)).toEqual({
      count: 6,
      title: '踏遍邻里',
      nextTitle: null,
      toNext: null,
    })
  })

  it('非数组输入当作空册', () => {
    expect(stampBook(null).count).toBe(0)
    expect(stampBook('abc').count).toBe(0)
  })

  it('印章档位的门槛严格递增，起点为 0', () => {
    expect(VISIT_STAMP_TIERS[0].min).toBe(0)
    for (let i = 1; i < VISIT_STAMP_TIERS.length; i++) {
      expect(VISIT_STAMP_TIERS[i].min).toBeGreaterThan(VISIT_STAMP_TIERS[i - 1].min)
    }
  })
})
