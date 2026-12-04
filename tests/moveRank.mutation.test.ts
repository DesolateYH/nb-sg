import { describe, expect, it, vi } from 'vitest'
import { rankByDps } from '../shared/moveRank'

// 真实数据里每个伤害招式都有每秒伤害，抓不到「放行 perSec 为 null 的伤害招式」这一变异。
// 这里替换对比表的数据源，只为构造这种行。
const rows = vi.hoisted(() => [] as unknown[])
vi.mock('../shared/moveCompare', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../shared/moveCompare')>()
  return { ...mod, moveCompareRows: () => rows }
})

describe('moveRank 变异硬化：只上榜有每秒伤害的伤害招式', () => {
  it('伤害招式若没有每秒伤害（null）不上榜', () => {
    rows.splice(0, rows.length,
      { name: '无速', level: 1, role: '伤害', kind: 'x', cycle: 0, perSec: null },
      { name: '快', level: 2, role: '伤害', kind: 'x', cycle: 1, perSec: 5 },
      { name: '治', level: 3, role: '治疗', kind: 'x', cycle: 1, perSec: null },
    )
    expect(rankByDps('jianshi').map((r) => r.name)).toEqual(['快'])
  })
})
