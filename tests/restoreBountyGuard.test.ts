import { describe, it, expect } from 'vitest'
import { newPlayer, Room } from '../server/room'
import { restoreProfile, type SavedProfile } from '../shared/domain/player/profile'
import type { BountyState } from '../shared/bounty'

function saved(bounty: unknown): SavedProfile {
  return {
    nickname: '甲', cls: 'jianshi', level: 1, exp: 0, hp: 100, wuzhu: 0,
    inventory: [], equipped: {} as SavedProfile['equipped'],
    bounty: bounty as BountyState, stats: {} as SavedProfile['stats'], visited: [],
  }
}

function restore(bounty: unknown) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  restoreProfile(p, saved(bounty))
  return p
}

describe('restoreProfile 的悬赏校验', () => {
  it('认不出的 id（含原型键）直接清掉，不留幽灵悬赏', () => {
    expect(restore({ id: 'toString', killed: 2 }).bounty).toBeNull()
    expect(restore({ id: 'bogus', killed: 2 }).bounty).toBeNull()
  })

  it('killed 非整数或负数时清掉，不让坏进度混进领域层', () => {
    expect(restore({ id: 'zhuyeqing', killed: '4' }).bounty).toBeNull()
    expect(restore({ id: 'zhuyeqing', killed: -1 }).bounty).toBeNull()
    expect(restore({ id: 'zhuyeqing', killed: Number.NaN }).bounty).toBeNull()
  })

  it('超出上限的 killed 夹回 need，与 Store.parseBounty 同口径', () => {
    const p = restore({ id: 'zhuyeqing', killed: 999 })
    expect(p.bounty).toEqual({ id: 'zhuyeqing', killed: 5 })
  })

  it('合法悬赏逐位保留', () => {
    const p = restore({ id: 'zhuyeqing', killed: 3 })
    expect(p.bounty).toEqual({ id: 'zhuyeqing', killed: 3 })
  })
})
