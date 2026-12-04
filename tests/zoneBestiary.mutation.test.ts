import { describe, expect, it } from 'vitest'
import { GATHER_NODES } from '../shared/gather'
import { ringAt, type Terrain } from '../shared/map'
import { ITEMS } from '../shared/items'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { zoneBestiary } from '../shared/zoneBestiary'

const ZONES: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('地带图鉴变异硬化（zoneBestiary）', () => {
  it('常驻怪取本带第一只非精英刷新点，不取精英（精英不算常驻）', () => {
    for (const t of ZONES) {
      const sp = MOB_SPAWNS.find((s) => !s.elite && ringAt(s.x, s.y) === t)!
      expect(zoneBestiary(t).mob, t).toBe(MOBS[sp.type].name)
    }
  })

  it('采集物取本带第一个采集点的物品名', () => {
    for (const t of ZONES) {
      const node = GATHER_NODES.find((n) => ringAt(n.x, n.y) === t)!
      expect(zoneBestiary(t).item, t).toBe(ITEMS[node.item].name)
    }
  })

  it('只要有一项缺失就整体返回空串对，不给半截的图鉴', () => {
    expect(zoneBestiary('nope' as Terrain)).toEqual({ mob: '', item: '' })
  })
})
