import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Room } from '../server/room'
import { attachConnection, handleDuelAccept, handleDuelRequest } from '../server/net'
import { Store } from '../server/persistence'
import type { ProfileRepository } from '../server/domain/profileRepository'
import type { SavedProfile } from '../shared/domain/player/profile'
import { FakeWebSocket, join } from './net.testkit'

/**
 * 随时可以掐断写入的内存仓储。「断线那次保存失败之后会怎样」这类行为
 * 只有注入故障才验得出，真把磁盘弄坏不是一个可重复的办法。
 */
class SwitchableRepo implements ProfileRepository {
  readonly rows = new Map<string, SavedProfile>()

  constructor(public failWrites = false) {}

  load(token: string): SavedProfile | null {
    return this.rows.get(token) ?? null
  }

  save(token: string, profile: SavedProfile): void {
    if (this.failWrites) throw new Error('模拟磁盘不可写')
    this.rows.set(token, profile)
  }
}

let errSpy: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  errSpy.mockRestore()
})

interface Session {
  ws: FakeWebSocket
  id: string
  token: string
}

function connect(room: Room, nickname: string, token?: string): Session {
  const ws = new FakeWebSocket()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attachConnection(room, ws as any)
  join(ws, { nickname, token })
  const welcome = ws.last() as { t: string; playerId: string; token: string }
  expect(welcome.t).toBe('welcome')
  return { ws, id: welcome.playerId, token: welcome.token }
}

describe('切磋中断线', () => {
  it('存下来的是结束切磋之后的血，不是场上那个临时值', () => {
    const store = new Store(':memory:')
    const room = new Room({ repo: store })
    const a = connect(room, '甲')
    const b = connect(room, '乙')
    const pa = room.players.get(a.id)!

    // 两个人都在出生点，距离 0，邀战直接成立
    handleDuelRequest(room, a.id, b.id)
    handleDuelAccept(room, b.id)
    expect(room.duelOf(a.id)).not.toBeNull()

    // 被打到 3 血。切磋的规矩是「打不死人，结束后回到开打时的血」，
    // 所以这个 3 从来不是他真正的血量
    const hp0 = pa.hp
    pa.hp = 3

    a.ws.emit('close')
    expect(store.load(a.token)!.hp).toBe(hp0)
    store.close()
  })

  it('对手也从切磋里出来了，一方断线不该把另一方留在场上', () => {
    const store = new Store(':memory:')
    const room = new Room({ repo: store })
    const a = connect(room, '甲')
    const b = connect(room, '乙')
    handleDuelRequest(room, a.id, b.id)
    handleDuelAccept(room, b.id)

    a.ws.emit('close')
    expect(room.duelOf(b.id)).toBeNull()
    store.close()
  })
})

describe('断线保存失败之后立刻用同一个凭据重登', () => {
  it('进度不回退 —— 库里那一份是上一次成功落盘的旧进度', () => {
    const room = new Room({ repo: new SwitchableRepo(true) })
    const first = connect(room, '赵子龙')
    const p = room.players.get(first.id)!
    p.level = 7
    p.wuzhu = 1234
    p.bounty = { id: 'zhuyeqing', killed: 4 }
    p.visited = ['cun', 'xigu2', 'guji1']

    first.ws.emit('close')
    // 写失败了，所以这份数据还在待保存表里
    expect(room.saves.pendingCount()).toBe(1)

    const again = connect(room, '赵子龙', first.token)
    const back = room.players.get(again.id)!
    expect(back.level).toBe(7)
    expect(back.wuzhu).toBe(1234)
    expect(back.bounty).toEqual({ id: 'zhuyeqing', killed: 4 })
    expect(back.visited).toEqual(['cun', 'xigu2', 'guji1'])
    expect(again.id).not.toBe(first.id)
  })

  it('那条记录转交给了新连接，下一个保存周期还会试着写它', () => {
    const room = new Room({ repo: new SwitchableRepo(true) })
    const first = connect(room, '赵子龙')
    room.players.get(first.id)!.level = 7
    first.ws.emit('close')

    connect(room, '赵子龙', first.token)
    // 不转交的话它就没人管了：要等玩家再做一件会 markDirty 的事才有机会写进库
    expect(room.saves.pendingCount()).toBe(1)
    expect(room.saves.flush()).toEqual({ ok: false, saved: 0, pending: 1 })
  })

  it('旧快照不会在新进度之后写回库', () => {
    const repo = new SwitchableRepo(true)
    const room = new Room({ repo })
    const first = connect(room, '赵子龙')
    room.players.get(first.id)!.level = 7
    first.ws.emit('close')
    expect(room.saves.pendingCount()).toBe(1)

    // 同凭据重登，继续往前打
    const again = connect(room, '赵子龙', first.token)
    const back = room.players.get(again.id)!
    back.level = 12
    back.wuzhu = 5000
    room.markDirty(again.id)

    repo.failWrites = false
    expect(room.saves.flush().ok).toBe(true)
    // 那条 7 级的旧快照已经不存在了，库里只可能是新进度
    expect(repo.rows.get(first.token)!.level).toBe(12)
    expect(repo.rows.get(first.token)!.wuzhu).toBe(5000)
  })
})

describe('离线待保存到上限', () => {
  it('拒绝新入场并说明原因，不静默丢掉已经攒下的存档', () => {
    const room = new Room({ repo: new SwitchableRepo(true), offlinePendingMax: 1 })
    const first = connect(room, '甲')
    first.ws.emit('close')
    expect(room.saves.offlineFull()).toBe(true)

    const late = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, late as any)
    join(late, { nickname: '乙' })
    const got = late.last() as { t: string; code: string }
    expect(got.t).toBe('error')
    expect(got.code).toBe('INTERNAL_ERROR')
    expect(room.players.size).toBe(0)
    // 拒的是新入场，已经攒下的那一条一个字没丢
    expect(room.saves.pendingCount()).toBe(1)
  })
})
