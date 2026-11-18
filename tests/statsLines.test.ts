import { describe, it, expect } from 'vitest'
import { statsLines } from '../shared/stats'

describe('statsLines', () => {
  it('四字段压成人物页那三行，文案与既有展示逐字一致', () => {
    expect(statsLines({ kills: 120, elites: 8, deaths: 3, bounties: 5 })).toEqual([
      { label: '击杀', value: '120', desc: '其中守关精英 8 只', off: false },
      { label: '阵亡', value: '3', desc: '', off: true },
      { label: '悬赏', value: '5', desc: '张已交差', off: false },
    ])
  })

  it('零阵亡那行给出「一次都没倒下」', () => {
    expect(statsLines({ kills: 0, elites: 0, deaths: 0, bounties: 0 })[1]).toEqual({
      label: '阵亡', value: '0', desc: '一次都没倒下', off: true,
    })
  })

  it('坏数值退化到 0，不把 NaN 画进面板', () => {
    const rows = statsLines({ kills: NaN, elites: Infinity, deaths: -2, bounties: 1.7 })
    expect(rows.map((r) => r.value)).toEqual(['0', '0', '1'])
    expect(rows[0].desc).toBe('其中守关精英 0 只')
  })
})
