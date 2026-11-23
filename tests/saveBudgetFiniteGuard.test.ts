import { describe, it, expect } from 'vitest'
import { SaveCoordinator } from '../server/application/saveCoordinator'
import type { ProfileRepository } from '../server/domain/profileRepository'
import type { SavedProfile } from '../shared/domain/player/profile'

const BASE: SavedProfile = {
  nickname: '甲', cls: 'jianshi', level: 1, exp: 0, hp: 120, wuzhu: 0,
  inventory: [], equipped: { weapon: null, armor: null, accessory: null },
  bounty: null, stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 }, visited: ['cun'],
}

function setup() {
  let writes = 0
  const repo: ProfileRepository = { load: () => null, save: () => { writes++ } }
  const coord = new SaveCoordinator({ online: () => ({ token: 't', profile: BASE }), repo })
  coord.beginShutdown()
  coord.markDirty('p')
  coord.retire('p')
  return { coord, getWrites: () => writes }
}

describe('存档预算的有限性守门', () => {
  it('非有限预算不当成「无限预算」，本轮不写、留待下轮', () => {
    const { coord, getWrites } = setup()
    const r = coord.flush({ budgetMs: NaN })
    expect(r.saved).toBe(0)
    expect(getWrites()).toBe(0)
    expect(coord.pendingCount()).toBe(1)
  })

  it('合法预算照常写入', () => {
    const { coord, getWrites } = setup()
    const r = coord.flush({ budgetMs: 1000 })
    expect(r.saved).toBe(1)
    expect(getWrites()).toBe(1)
  })
})
