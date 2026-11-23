import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { Store } from '../server/persistence'
import { restoreProfile } from '../shared/domain/player/profile'
import { HOME_STATION, WAYSTATIONS } from '../shared/waystation'

const MAP = new Room().map

const BASE = {
  nickname: '甲', cls: 'jianshi' as const, level: 1, exp: 0, hp: 120, wuzhu: 0,
  inventory: [], equipped: { weapon: null, armor: null, accessory: null },
  bounty: null, stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 },
  visited: [HOME_STATION],
}

const BAD = [
  'xigu2', 'xigu2', 'bogus', null, 123, '__proto__', 'cun',
  ...Array.from({ length: 200 }, () => 'guji1'),
]

const EXPECTED = [HOME_STATION, 'xigu2', 'guji1']

describe('restoreProfile 的驿站守门（领域入口，不只是仓储适配层）', () => {
  it('离线待保存那份绕过 parseVisited 时，坏 id 与重复项也不能进角色', () => {
    const p = newPlayer('p1', '甲', 'jianshi', MAP)
    restoreProfile(p, { ...BASE, visited: BAD as never })
    expect(p.visited).toEqual(EXPECTED)
  })

  it('仓储与领域入口对同一份坏踏勘记录的净化结果一致', () => {
    const store = new Store(':memory:')
    try {
      store.save('x', { ...BASE, visited: BAD as never })
      const fromStore = store.load('x')!.visited
      const p = newPlayer('p2', '甲', 'jianshi', MAP)
      restoreProfile(p, { ...BASE, visited: BAD as never })
      expect(fromStore).toEqual(EXPECTED)
      expect(p.visited).toEqual(fromStore)
    } finally {
      store.close()
    }
  })

  it('合法踏勘记录逐位保留，数量上限就是驿站总数', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    const p = newPlayer('p3', '甲', 'jianshi', MAP)
    restoreProfile(p, { ...BASE, visited: all })
    expect(p.visited).toEqual([HOME_STATION, ...all.filter((id) => id !== HOME_STATION)])
  })
})
