import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { SaveCoordinator, type TokenedProfile } from '../server/application/saveCoordinator'
import type { ProfileRepository } from '../server/domain/profileRepository'
import type { SavedProfile } from '../shared/domain/player/profile'

const PROFILE: SavedProfile = {
  nickname: '赵子龙',
  cls: 'jianshi',
  level: 3,
  exp: 120,
  hp: 190,
  wuzhu: 456,
  inventory: [{ itemId: 'jinchuangyao', count: 2 }],
  equipped: { weapon: 'tiejian', armor: 'bujia', accessory: null },
  bounty: { id: 'zhuyeqing', killed: 3 },
  stats: { kills: 12, elites: 1, deaths: 2, bounties: 3 },
  visited: ['cun', 'xigu2'],
}

/** 内存仓储，随时可以掐断写入 —— 「写盘失败」这件事只有这样才验得出 */
class FakeRepo implements ProfileRepository {
  readonly rows = new Map<string, SavedProfile>()
  failWrites = false
  writes = 0

  load(token: string): SavedProfile | null {
    return this.rows.get(token) ?? null
  }

  save(token: string, profile: SavedProfile): void {
    this.writes += 1
    if (this.failWrites) throw new Error('模拟磁盘不可写')
    this.rows.set(token, profile)
  }
}

/** 在线玩家的替身表：playerId → 凭据与当前存档 */
function onlineTable(rows: Record<string, TokenedProfile>) {
  return (playerId: string): TokenedProfile | null => rows[playerId] ?? null
}

// 失败路径会往 console.error 写失败原因与待保存数量，测试里不需要看那些噪音
let errSpy: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  errSpy.mockRestore()
})

describe('周期保存的失败与重试', () => {
  it('写盘失败时记录留着，返回失败结果与待保存数量', () => {
    const repo = new FakeRepo()
    const online = onlineTable({ a: { token: 'tok-a', profile: PROFILE } })
    const saves = new SaveCoordinator({ repo, online })
    repo.failWrites = true
    saves.markDirty('a')

    const res = saves.flush()
    expect(res).toEqual({ ok: false, saved: 0, pending: 1 })
    expect(repo.rows.size).toBe(0)
  })

  it('一次失败之后，即使没有新操作，下一个周期仍然再试', () => {
    const repo = new FakeRepo()
    const online = onlineTable({ a: { token: 'tok-a', profile: PROFILE } })
    const saves = new SaveCoordinator({ repo, online })
    repo.failWrites = true
    saves.markDirty('a')
    expect(saves.flush().ok).toBe(false)

    // 磁盘恢复，但玩家一动不动 —— 没有任何 markDirty
    repo.failWrites = false
    const res = saves.flush()
    expect(res).toEqual({ ok: true, saved: 1, pending: 0 })
    expect(repo.rows.get('tok-a')).toEqual(PROFILE)
  })

  it('成功写进库的那一条才被清掉，同一轮里另一个人失败不影响它', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({
      repo,
      online: onlineTable({
        a: { token: 'tok-a', profile: PROFILE },
        b: { token: 'tok-b', profile: PROFILE },
      }),
    })
    // 只让 tok-b 那一条写失败
    const realSave = repo.save.bind(repo)
    repo.save = (token, profile) => {
      if (token === 'tok-b') throw new Error('模拟只有这一条写不进去')
      realSave(token, profile)
    }
    saves.markDirty('a')
    saves.markDirty('b')

    const res = saves.flush()
    expect(res).toEqual({ ok: false, saved: 1, pending: 1 })
    expect([...repo.rows.keys()]).toEqual(['tok-a'])
  })

  it('人已经不在房间里的在线记录直接丢掉 —— 留着会让待保存数永远清不掉', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({ repo, online: onlineTable({}) })
    saves.markDirty('走了的人')
    expect(saves.flush()).toEqual({ ok: true, saved: 0, pending: 0 })
  })

  it('没有仓储的房间不攒待保存记录', () => {
    const saves = new SaveCoordinator({ online: onlineTable({ a: { token: 'x', profile: PROFILE } }) })
    saves.markDirty('a')
    expect(saves.pendingCount()).toBe(0)
  })
})

describe('预算内轮转保存', () => {
  it.each(['在线', '离线'] as const)('失败首条耗完预算后，下一轮仍会尝试后面的%s存档', (kind) => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({
      repo,
      online: onlineTable({
        a: { token: 'tok-a', profile: PROFILE },
        b: { token: 'tok-b', profile: { ...PROFILE, level: 8 } },
      }),
    })
    if (kind === '在线') {
      saves.markDirty('a')
      saves.markDirty('b')
    } else {
      saves.beginShutdown()
      saves.retire('a')
      saves.retire('b')
    }
    let now = 0
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now)
    const attempted: string[] = []
    repo.save = (token, profile) => {
      now += 1
      attempted.push(token)
      if (token === 'tok-a') throw new Error('这一条持续不可写')
      repo.rows.set(token, profile)
    }

    try {
      expect(saves.flush({ budgetMs: 1 })).toEqual({ ok: false, saved: 0, pending: 2 })
      expect(saves.flush({ budgetMs: 1 })).toEqual({ ok: false, saved: 1, pending: 1 })
      expect(attempted).toEqual(['tok-a', 'tok-b'])
      expect(repo.rows.get('tok-b')).toEqual({ ...PROFILE, level: 8 })
    } finally {
      clock.mockRestore()
    }
  })

  it('budgetMs 为负按 0 处理 —— 时钟回拨也不把一轮保存当成「已超预算」', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({
      repo,
      online: onlineTable({ a: { token: 'tok-a', profile: PROFILE } }),
    })
    saves.markDirty('a')
    // started 取到 100，第一次 spent() 时时钟被 NTP 回拨到 95（elapsed = -5）。
    // 负预算下 -5 >= -5 成立，一轮直接放弃；夹到 0 后 -5 >= 0 不成立，照常写。
    const clock = vi.spyOn(Date, 'now')
      .mockImplementationOnce(() => 100)
      .mockImplementation(() => 95)
    try {
      expect(saves.flush({ budgetMs: -5 })).toEqual({ ok: true, saved: 1, pending: 0 })
      expect(repo.rows.get('tok-a')).toEqual(PROFILE)
    } finally {
      clock.mockRestore()
    }
  })

  it('在线玩家每轮都有新进度时，离线存档也能在下一轮获得预算', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({
      repo,
      online: onlineTable({
        a: { token: 'tok-a', profile: PROFILE },
        b: { token: 'tok-b', profile: { ...PROFILE, level: 8 } },
      }),
    })
    saves.markDirty('a')
    saves.beginShutdown()
    saves.retire('b')
    let now = 0
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now)
    repo.save = (token, profile) => {
      now += 1
      repo.rows.set(token, profile)
    }

    try {
      expect(saves.flush({ budgetMs: 1 })).toEqual({ ok: false, saved: 1, pending: 1 })
      saves.markDirty('a')
      expect(saves.flush({ budgetMs: 1 })).toEqual({ ok: false, saved: 1, pending: 1 })
      expect(repo.rows.get('tok-b')).toEqual({ ...PROFILE, level: 8 })
    } finally {
      clock.mockRestore()
    }
  })
})

describe('离场与离线待保存', () => {
  it('离场立刻试写一次，成功就不留记录', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({ repo, online: onlineTable({ a: { token: 'tok-a', profile: PROFILE } }) })
    saves.markDirty('a')
    saves.retire('a')
    expect(repo.rows.get('tok-a')).toEqual(PROFILE)
    expect(saves.pendingCount()).toBe(0)
  })

  it('离场写失败时按凭据留一条离线待保存，下一个周期还会试', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({ repo, online: onlineTable({ a: { token: 'tok-a', profile: PROFILE } }) })
    repo.failWrites = true
    saves.retire('a')
    expect(saves.pendingCount()).toBe(1)

    repo.failWrites = false
    expect(saves.flush()).toEqual({ ok: true, saved: 1, pending: 0 })
    expect(repo.rows.get('tok-a')).toEqual(PROFILE)
  })

  it('离场之后那条在线记录不再重复计数', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({ repo, online: onlineTable({ a: { token: 'tok-a', profile: PROFILE } }) })
    repo.failWrites = true
    saves.markDirty('a')
    saves.retire('a')
    expect(saves.pendingCount()).toBe(1)
  })
})

describe('同凭据立即重登', () => {
  it('优先恢复还没写进库的那一份，而不是库里的旧进度', () => {
    const repo = new FakeRepo()
    repo.rows.set('tok-a', { ...PROFILE, level: 1, wuzhu: 0, bounty: null })
    const saves = new SaveCoordinator({ repo, online: onlineTable({ a: { token: 'tok-a', profile: PROFILE } }) })
    repo.failWrites = true
    saves.retire('a')

    const rec = saves.recover('tok-a')
    // 读库那一份是上一次成功落盘的进度：打完一张悬赏、断线、马上重登，悬赏白打
    expect(rec).toEqual({ profile: PROFILE, unsaved: true })
  })

  it('摘走之后那份旧快照不会再写回库 —— 否则新进度会被十分钟前的存档覆盖', () => {
    const repo = new FakeRepo()
    const online: Record<string, TokenedProfile> = {
      a: { token: 'tok-a', profile: PROFILE },
    }
    const saves = new SaveCoordinator({ repo, online: (id) => online[id] ?? null })
    repo.failWrites = true
    saves.retire('a')

    saves.recover('tok-a')
    // 新会话换了 playerId，同一个凭据，进度已经往前走了
    const newer = { ...PROFILE, level: 9, wuzhu: 9999 }
    delete online.a
    online.b = { token: 'tok-a', profile: newer }
    saves.markDirty('b')

    repo.failWrites = false
    expect(saves.flush().ok).toBe(true)
    expect(repo.rows.get('tok-a')).toEqual(newer)
  })

  it('没有待保存记录时读库，并说明这份数据已经保住了', () => {
    const repo = new FakeRepo()
    repo.rows.set('tok-a', PROFILE)
    const saves = new SaveCoordinator({ repo, online: onlineTable({}) })
    expect(saves.recover('tok-a')).toEqual({ profile: PROFILE, unsaved: false })
  })

  it('没见过的凭据返回 null', () => {
    const saves = new SaveCoordinator({ repo: new FakeRepo(), online: onlineTable({}) })
    expect(saves.recover('没见过的凭据')).toBeNull()
  })
})

describe('离线待保存的容量上限', () => {
  it('到上限之前不拦人，到了就报满', () => {
    const repo = new FakeRepo()
    const online: Record<string, TokenedProfile> = {}
    const saves = new SaveCoordinator({ repo, online: (id) => online[id] ?? null, offlinePendingMax: 2 })
    repo.failWrites = true

    online.a = { token: 'tok-a', profile: PROFILE }
    saves.retire('a')
    expect(saves.offlineFull()).toBe(false)

    online.b = { token: 'tok-b', profile: PROFILE }
    saves.retire('b')
    expect(saves.offlineFull()).toBe(true)
  })

  it('到上限也不丢正在离场的人的存档 —— 拒的是新入场，不是已经在线的人退场', () => {
    const repo = new FakeRepo()
    const online: Record<string, TokenedProfile> = {
      a: { token: 'tok-a', profile: PROFILE },
      b: { token: 'tok-b', profile: PROFILE },
    }
    const saves = new SaveCoordinator({ repo, online: (id) => online[id] ?? null, offlinePendingMax: 1 })
    repo.failWrites = true
    saves.retire('a')
    saves.retire('b')
    expect(saves.pendingCount()).toBe(2)

    repo.failWrites = false
    expect(saves.flush()).toEqual({ ok: true, saved: 2, pending: 0 })
  })
})

describe('摘掉仓储之后', () => {
  it('不再写库 —— 停机关库之后迟到的 close 回调不能撞上一个已经关闭的连接', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({ repo, online: onlineTable({ a: { token: 'tok-a', profile: PROFILE } }) })
    saves.detach()
    saves.markDirty('a')
    saves.retire('a')
    expect(repo.writes).toBe(0)
  })
})

describe('失败日志', () => {
  it('记下失败原因与待保存数量，但一个字的角色凭据都不进日志', () => {
    const repo = new FakeRepo()
    const saves = new SaveCoordinator({ repo, online: onlineTable({ a: { token: '凭据-不该出现', profile: PROFILE } }) })
    repo.failWrites = true
    saves.markDirty('a')
    saves.flush()

    expect(errSpy).toHaveBeenCalled()
    const logged = errSpy.mock.calls.flat().map((v: unknown) => String(v)).join(' ')
    expect(logged).toContain('1 条')
    expect(logged).toContain('模拟磁盘不可写')
    expect(logged).not.toContain('凭据-不该出现')
  })
})
