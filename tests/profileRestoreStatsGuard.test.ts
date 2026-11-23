import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { Store, type SavedProfile } from '../server/persistence'
import { restoreProfile } from '../shared/domain/player/profile'
import { parseStats, sanitizeStats } from '../shared/stats'

const MAP = new Room().map

const BASE: SavedProfile = {
  nickname: '甲', cls: 'jianshi', level: 1, exp: 0, hp: 120, wuzhu: 0,
  inventory: [], equipped: { weapon: null, armor: null, accessory: null },
  bounty: null, stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 }, visited: ['cun'],
}

const BAD = { kills: -5, elites: 2, deaths: NaN, bounties: 1.5 }
const CLEAN = { kills: 0, elites: 0, deaths: 0, bounties: 0 }

describe('restoreProfile 的战绩守门（领域入口，不只是仓储适配层）', () => {
  it('离线待保存那份绕过 parseStats 时，坏战绩也不能进角色', () => {
    const p = newPlayer('p1', '甲', 'jianshi', MAP)
    restoreProfile(p, { ...BASE, stats: BAD as never })
    expect(p.stats).toEqual(CLEAN)
  })

  it('仓储与领域入口对同一份坏战绩的净化结果一致', () => {
    expect(sanitizeStats(BAD)).toEqual(CLEAN)
    const store = new Store(':memory:')
    try {
      store.save('x', { ...BASE, stats: BAD as never })
      const fromStore = store.load('x')!.stats
      const p = newPlayer('p2', '甲', 'jianshi', MAP)
      restoreProfile(p, { ...BASE, stats: BAD as never })
      expect(fromStore).toEqual(CLEAN)
      expect(p.stats).toEqual(fromStore)
      expect(parseStats(JSON.stringify(BAD))).toEqual(fromStore)
    } finally {
      store.close()
    }
  })

  it('合法战绩逐位保留，包括安全整数上界与精英是击杀子集', () => {
    const ok = { kills: 7, elites: 3, deaths: 1, bounties: Number.MAX_SAFE_INTEGER }
    expect(sanitizeStats(ok)).toEqual(ok)
  })
})
