import { describe, it, expect } from 'vitest'
import { GATHER_NODES } from '../shared/gather'
import { gatherTierOf } from '../shared/gatherTier'
import { toolOf } from '../shared/lifeTools'
import { canDoAction, gateText } from '../shared/lifeGrowth'

// 变异硬化：未知行动种类一律不能做；同档采集物不能被说成「需更高档」；
// 非字符串的采集物 id 不能借工具的档位去触发「更高档」提示。
// 用铁镐（2 档、需 4 级）：xp=0 时专精 1 级拿不动，只该提示缺专精。
const tiegao = toolOf('tiegao')!

describe('lifeGrowth 变异硬化', () => {
  it('未知的行动种类一律不能做', () => {
    expect(canDoAction('unknown', 'zhusun', 999, 'zhulian')).toBe(false)
  })

  it('采集物与工具同一档时，不提示「需更高档采集工具」，只提示缺专精', () => {
    const item = GATHER_NODES.map((n) => n.item).find((i) => gatherTierOf(i) === tiegao.tier)
    expect(item).toBeDefined()
    expect(gateText('gather', item, 0, 'tiegao')).toBe(`需生活专精 ${tiegao.level} 级`)
  })

  it('采集物 id 非字符串时，不借工具档位给出「需更高档采集工具」', () => {
    expect(gateText('gather', 5, 0, 'tiegao')).toBe(`需生活专精 ${tiegao.level} 级`)
  })
})
