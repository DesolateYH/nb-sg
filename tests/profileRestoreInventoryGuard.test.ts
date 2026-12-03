import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { Store, type SavedProfile } from '../server/persistence'
import { restoreProfile } from '../shared/domain/player/profile'
import { ITEMS } from '../shared/items'
import { INVENTORY_SLOTS } from '../shared/constants'

const MAP = new Room().map

const BASE: SavedProfile = {
  nickname: '赵子龙',
  cls: 'jianshi',
  level: 3,
  exp: 120,
  hp: 190,
  wuzhu: 456,
  inventory: [],
  equipped: { weapon: null, armor: null, accessory: null },
  bounty: null,
  stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 },
  visited: ['cun'],
  homestead: { buildings: [], expansions: 0 },
}

/** 一份从外部混进来的坏背包：原型键、坏数量、货币、null、超上限、不可堆叠多件 */
function badInventory(): unknown[] {
  const rows: unknown[] = [
    { itemId: '__proto__', count: 1 },
    { itemId: 'constructor', count: 2 },
    { itemId: 'toString', count: 3 },
    { itemId: 'jinchuangyao', count: 0 },
    { itemId: 'jinchuangyao', count: -3 },
    { itemId: 'jinchuangyao', count: 1.5 },
    { itemId: 'wuzhu', count: 5 },
    null,
    { itemId: 'tiejian', count: 99 },
  ]
  for (let i = 0; i < INVENTORY_SLOTS + 2; i++) {
    rows.push({ itemId: 'jinchuangyao', count: 2 })
  }
  return rows
}

const EXPECTED = [
  ...(ITEMS.tiejian.stackable ? [{ itemId: 'tiejian', count: 99 }] : [{ itemId: 'tiejian', count: 1 }]),
  ...Array.from({ length: INVENTORY_SLOTS - 1 }, () => ({ itemId: 'jinchuangyao', count: 2 })),
]

describe('restoreProfile 的背包守门（领域入口，不只是仓储适配层）', () => {
  it('离线待保存那份绕过 Store.parseInventory 时，坏槽位也不能进角色背包', () => {
    const p = newPlayer('p1', '赵子龙', 'jianshi', MAP)
    restoreProfile(p, { ...BASE, inventory: badInventory() as never })
    expect(p.inventory).toEqual(EXPECTED)
  })

  it('仓储和领域入口对同一份坏背包的净化结果一致', () => {
    const raw = badInventory()
    const store = new Store(':memory:')
    try {
      store.save('x', { ...BASE, inventory: raw as never })
      const fromStore = store.load('x')!.inventory
      const p = newPlayer('p2', '赵子龙', 'jianshi', MAP)
      restoreProfile(p, { ...BASE, inventory: raw as never })
      expect(fromStore).toEqual(EXPECTED)
      expect(p.inventory).toEqual(fromStore)
    } finally {
      store.close()
    }
  })
})
