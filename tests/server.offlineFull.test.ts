import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type WebSocket from 'ws'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { attachConnection } from '../server/net'
import type { ProfileRepository } from '../server/domain/profileRepository'
import { FakeWebSocket, sendMsg } from './net.testkit'

/**
 * 数据库完全写不进去的仓库。`load` 返回 null 才能把场景收窄到
 * 「离线待保存表满了，而这个人自己那份就在表里」。
 */
const brokenRepo: ProfileRepository = {
  load: () => null,
  save: () => {
    throw new Error('模拟数据库不可写')
  },
}

function ctx(id: string, token: string): ClientCtx {
  return {
    id, token, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/** 房间上限 1 条离线记录；玩家 a 离场时写库失败，正好占满这一条 */
function fullOfflineRoom(): Room {
  const room = new Room({ repo: brokenRepo, offlinePendingMax: 1 })
  const p = newPlayer('a', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('a', 'tokA'))
  room.removePlayer('a')
  return room
}

let errSpy: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  errSpy.mockRestore()
})

describe('离线待保存表满时的入场', () => {
  it('本人凭据先认领自己那一份，而不是被自己占满的表挡在门外', () => {
    const room = fullOfflineRoom()
    expect(room.saves.offlineFull()).toBe(true)

    const ws = new FakeWebSocket()
    attachConnection(room, ws as unknown as WebSocket)
    sendMsg(ws, { t: 'join', nickname: '甲', cls: 'jianshi', token: 'tokA' })

    expect(ws.last()).toMatchObject({ t: 'welcome' })
    expect(ws.closed).toBe(false)
  })

  it('别人的凭据在表满时仍然拒 —— 那份待保存记录不归他', () => {
    const room = fullOfflineRoom()
    expect(room.saves.offlineFull()).toBe(true)

    const ws = new FakeWebSocket()
    attachConnection(room, ws as unknown as WebSocket)
    sendMsg(ws, { t: 'join', nickname: '乙', cls: 'jianshi', token: 'tokB' })

    expect(ws.last()).toMatchObject({ t: 'error', code: 'INTERNAL_ERROR' })
    expect(ws.closed).toBe(true)
  })
})
