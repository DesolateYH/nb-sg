import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handlePartyAccept, handlePartyInvite } from '../server/net'
import { PARTY_MAX } from '../shared/party'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  for (let i = 1; i <= PARTY_MAX + 1; i++) {
    const p = newPlayer(`p${i}`, `玩家${i}`, 'jianshi', room.map)
    room.addPlayer(p, ctx(p.id))
  }
  return room
}

describe('队伍满员时的邀请留存', () => {
  it('接受失败（队伍已满）不该吞掉邀请，空位出来后还能接受同一封', () => {
    const room = setup()
    for (let i = 2; i <= PARTY_MAX; i++) room.joinParty('p1', `p${i}`)
    expect(room.partyOf('p1').length).toBe(PARTY_MAX)

    handlePartyInvite(room, 'p1', `p${PARTY_MAX + 1}`)
    expect(room.invites.get(`p${PARTY_MAX + 1}`)).toBe('p1')

    handlePartyAccept(room, `p${PARTY_MAX + 1}`)
    expect(room.inParty(`p${PARTY_MAX + 1}`)).toBe(false)
    expect(room.invites.get(`p${PARTY_MAX + 1}`)).toBe('p1')

    // 有人退队腾出空位，原来那封邀请依然有效
    room.leaveParty('p2')
    handlePartyAccept(room, `p${PARTY_MAX + 1}`)
    expect(room.inParty(`p${PARTY_MAX + 1}`)).toBe(true)
  })

  it('接受成功时正常消费邀请（旧行为不变）', () => {
    const room = setup()
    handlePartyInvite(room, 'p1', 'p2')
    handlePartyAccept(room, 'p2')
    expect(room.inParty('p2')).toBe(true)
    expect(room.invites.has('p2')).toBe(false)
  })
})
