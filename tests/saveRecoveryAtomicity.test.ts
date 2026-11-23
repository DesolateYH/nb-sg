import { describe, it, expect } from 'vitest'
import { SaveCoordinator } from '../server/application/saveCoordinator'
import type { ProfileRepository } from '../server/domain/profileRepository'
import type { SavedProfile } from '../shared/domain/player/profile'

const BASE: SavedProfile = {
  nickname: '甲', cls: 'jianshi', level: 3, exp: 10, hp: 77, wuzhu: 5,
  inventory: [], equipped: { weapon: null, armor: null, accessory: null },
  bounty: null, stats: { kills: 1, elites: 0, deaths: 0, bounties: 0 }, visited: ['cun'],
}

function parked(): { coord: SaveCoordinator; repo: ProfileRepository } {
  const saved = new Map<string, SavedProfile>()
  const repo: ProfileRepository = {
    load: (t) => saved.get(t) ?? null,
    save: (t, p) => { saved.set(t, p) },
  }
  const coord = new SaveCoordinator({ online: () => ({ token: 't', profile: BASE }), repo })
  coord.beginShutdown() // retire 只 parked、不写库
  coord.markDirty('p')
  coord.retire('p')
  return { coord, repo }
}

describe('离线存档恢复的原子性', () => {
  it('recover 不再先删掉唯一的未落盘副本，join 成功才提交删除', () => {
    const { coord } = parked()
    expect(coord.pendingCount()).toBe(1)
    const rec = coord.recover('t')
    expect(rec?.unsaved).toBe(true)
    // 旧实现在这里已经把记录删掉：入场中途任何异常都会永久丢掉这份进度
    expect(coord.pendingCount()).toBe(1)
    coord.commitRecovery('t')
    expect(coord.pendingCount()).toBe(0)
  })

  it('commitRecovery 幂等，重复调用不会报错', () => {
    const { coord } = parked()
    coord.recover('t')
    coord.commitRecovery('t')
    expect(() => coord.commitRecovery('t')).not.toThrow()
    expect(coord.pendingCount()).toBe(0)
  })
})
