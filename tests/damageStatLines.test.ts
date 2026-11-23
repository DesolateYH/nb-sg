import { describe, expect, it } from 'vitest'
import { damageStatLines } from '../client/ui/damageStats'
import type { Stats } from '../shared/stats'

describe('damageStatLines — 伤害统计面板行', () => {
  it('从战绩派生三行读数，坏值归零', () => {
    const lines = damageStatLines({ kills: 12, elites: 3, deaths: 2, bounties: 4 })
    expect(lines).toHaveLength(3)
    expect(lines[0].label).toBe('输出')
    expect(lines[0].value).toBe('12') // 击杀当作输出的代理读数
    expect(lines[1].label).toBe('精英')
    expect(lines[1].value).toBe('3')
    expect(lines[2].label).toBe('承受')
    expect(lines[2].value).toBe('2')
  })

  it('小数 / 负数 / NaN 归零，不画出乱码', () => {
    const lines = damageStatLines({ kills: NaN, elites: -1, deaths: 2.9, bounties: 0 })
    expect(lines.map((l) => l.value)).toEqual(['0', '0', '2'])
  })

  it('null / 坏形状返回空数组', () => {
    expect(damageStatLines(null as unknown as Stats)).toEqual([])
    expect(damageStatLines(undefined as unknown as Stats)).toEqual([])
  })
})
