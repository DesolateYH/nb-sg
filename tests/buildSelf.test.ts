import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { buildSelf } from '../server/loop'
import { sanitizeSelfFrame } from '../shared/domain/player/selfSanitize'
import {
  handleDuelAccept, handleDuelRequest, handlePartyAccept, handlePartyInvite,
} from '../server/net'

/**
 * buildSelf 是把房间内部状态转成 SelfNet 协议的那一层，此前从没被直接
 * 测过——party.test.ts / duel.test.ts 钉的是 Room.partyOf / duelOf 这些
 * 房间状态本身对不对，没有一处钉过「发给客户端的那份 JSON 对不对」。
 * SelfNet.party 的说明写着「没组队时发空数组而不是 [自己]」，这条协议层
 * 的约定此前完全没有测试覆盖。
 */
function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function twoPlayers() {
  const room = new Room()
  const a = newPlayer('p1', '甲', 'jianshi', room.map)
  const b = newPlayer('p2', '乙', 'jianshi', room.map)
  room.addPlayer(a, ctx('p1'))
  room.addPlayer(b, ctx('p2'))
  return { room, a, b }
}

describe('buildSelf —— party', () => {
  it('没组队时发空数组，不是 [自己]', () => {
    const { room } = twoPlayers()
    expect(buildSelf(room, 'p1').party).toEqual([])
  })

  it('组队之后发整支队伍（含自己）', () => {
    const { room } = twoPlayers()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    const self1 = buildSelf(room, 'p1')
    const self2 = buildSelf(room, 'p2')
    expect(new Set(self1.party)).toEqual(new Set(['p1', 'p2']))
    expect(self1.party).toEqual(self2.party)
  })
})

describe('buildSelf —— 邀请 / 切磋的待处理状态', () => {
  it('invitedBy 反映收到的组队邀请，没有邀请时是 null', () => {
    const { room } = twoPlayers()
    expect(buildSelf(room, 'p2').invitedBy).toBeNull()
    handlePartyInvite(room, 'p1', 'p2')
    expect(buildSelf(room, 'p2').invitedBy).toBe('p1')
  })

  it('duelInvitedBy 反映收到的切磋邀战', () => {
    const { room, a, b } = twoPlayers()
    b.x = a.x
    b.y = a.y
    expect(buildSelf(room, 'p2').duelInvitedBy).toBeNull()
    handleDuelRequest(room, 'p1', 'p2')
    expect(buildSelf(room, 'p2').duelInvitedBy).toBe('p1')
  })

  it('duelFoe 反映正在进行的切磋对手', () => {
    const { room, a, b } = twoPlayers()
    b.x = a.x
    b.y = a.y
    expect(buildSelf(room, 'p1').duelFoe).toBeNull()
    handleDuelRequest(room, 'p1', 'p2')
    handleDuelAccept(room, 'p2')
    expect(buildSelf(room, 'p1').duelFoe).toBe('p2')
    expect(buildSelf(room, 'p2').duelFoe).toBe('p1')
  })
})

describe('buildSelf —— 与入口净化的往返一致性', () => {
  it('服务端真实自帧过一遍净化后逐字段不变，不被误伤', () => {
    const { room } = twoPlayers()
    const self = buildSelf(room, 'p1')
    expect(sanitizeSelfFrame(self)).toEqual({
      exp: self.exp, expNext: self.expNext, wuzhu: self.wuzhu,
      attackCd: self.attackCd, castRemain: self.castRemain, skillCds: self.skillCds,
      equipped: self.equipped, bounty: self.bounty,
      targetId: self.targetId, moveTarget: self.moveTarget,
    })
  })
})

describe('buildSelf —— moveTarget 是拷贝而不是原对象引用', () => {
  it('值相等，但不是同一个对象——快照不该和活跃状态共享引用', () => {
    const { room, a } = twoPlayers()
    a.moveTarget = { x: 100, y: 200 }
    const self = buildSelf(room, 'p1')
    expect(self.moveTarget).toEqual({ x: 100, y: 200 })
    expect(self.moveTarget).not.toBe(a.moveTarget)
  })

  it('没有移动目标时是 null', () => {
    const { room } = twoPlayers()
    expect(buildSelf(room, 'p1').moveTarget).toBeNull()
  })
})
