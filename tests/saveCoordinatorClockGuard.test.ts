import { describe, it, expect, vi, afterEach } from 'vitest'
import { SaveCoordinator } from '../server/application/saveCoordinator'
import type { SavedProfile } from '../shared/domain/player/profile'
import type { ProfileRepository } from '../server/domain/profileRepository'

const BASE: SavedProfile = {
  nickname: '甲', cls: 'jianshi', level: 1, exp: 0, hp: 120, wuzhu: 0,
  inventory: [], equipped: { weapon: null, armor: null, accessory: null },
  bounty: null, stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 }, visited: ['cun'],
}

function countingRepo(): { repo: ProfileRepository; writes: string[] } {
  const writes: string[] = []
  return {
    writes,
    repo: {
      load: () => null,
      save: (token) => { writes.push(token) },
    },
  }
}

/** 收 N 条离线待保存：beginShutdown 后 retire 只收不写 */
function queue(coord: SaveCoordinator, n: number): void {
  coord.beginShutdown()
  for (let i = 0; i < n; i++) {
    coord.markDirty(`p${i}`)
    coord.retire(`p${i}`)
  }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('SaveCoordinator.flush 的时间预算', () => {
  it('时钟回拨时不把「已经花掉的时间」倒回去 —— 单轮仍按预算停下', () => {
    const { repo, writes } = countingRepo()
    const coord = new SaveCoordinator({ online: (id) => ({ token: id, profile: BASE }), repo })
    queue(coord, 5)
    // started=1000 之后时钟被 NTP 拨回 900，再往前走。
    // 旧口径 spent() = now - started 会连续三次为负/零，把 5 条全写完 ——
    // 而 budget 的全部意义就是不让一轮存档拖住 20Hz 的世界。
    const times = [1000, 900, 950, 1000, 1050, 1100, 1150, 1200]
    let i = 0
    vi.spyOn(Date, 'now').mockImplementation(() => times[i++] ?? 2000)
    const result = coord.flush({ budgetMs: 50 })
    expect(result.saved).toBe(1)
    expect(writes).toHaveLength(1)
    expect(result.pending).toBe(4)
  })

  it('时钟正常前进时，预算口径与原来逐位一致', () => {
    const { repo, writes } = countingRepo()
    const coord = new SaveCoordinator({ online: (id) => ({ token: id, profile: BASE }), repo })
    queue(coord, 5)
    const times = [1000, 1010, 1020, 1030, 1040, 1050]
    let i = 0
    vi.spyOn(Date, 'now').mockImplementation(() => times[i++] ?? 2000)
    const result = coord.flush({ budgetMs: 25 })
    expect(result.saved).toBe(2)
    expect(writes).toHaveLength(2)
    expect(result.pending).toBe(3)
  })
})
