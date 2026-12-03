import { describe, expect, it } from 'vitest'
import { rankByDps } from '../shared/moveRank'

describe('moveRank 伤害招式排行', () => {
  it('豪杰伤害招式按每秒伤害从高到低，力斩千钧最快，霸王斧最慢', () => {
    const names = rankByDps('haojie').map((r) => r.name)
    expect(names[0]).toBe('力斩千钧')
    expect(names[names.length - 1]).toBe('霸王斧')
  })

  it('排行只含伤害招式，治疗与增益不上榜', () => {
    const rows = rankByDps('xianshushi')
    expect(rows.every((r) => r.role === '伤害')).toBe(true)
    expect(rows.map((r) => r.name)).toEqual(['寒冰刺'])
  })

  it('未知职业返回空数组', () => {
    expect(rankByDps('nope' as never)).toEqual([])
  })
})
