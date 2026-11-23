import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelAccept, handleDuelLeave, handleDuelRequest } from '../server/net'
import { DUEL_RANGE } from '../shared/duel'
import { PARTY_MAX } from '../shared/party'

describe('组队领域成员唯一性', () => {
  it('拒绝自身入队且不留下单人队', () => {
    const room = new Room()

    expect(room.joinParty('host', 'host')).toBe(false)

    expect(room.inParty('host')).toBe(false)
    expect(room.parties.size).toBe(0)
  })

  it('重复入队不占用第二个名额', () => {
    const room = new Room()
    expect(room.joinParty('host', 'member')).toBe(true)

    expect(room.joinParty('host', 'member')).toBe(false)

    expect(room.partyOf('host')).toEqual(['host', 'member'])
    expect(room.partyOf('member')).toEqual(['host', 'member'])
  })

  it('已有队员不能加入另一支队伍且两支队伍保持原状', () => {
    const room = new Room()
    room.joinParty('first', 'member')
    room.joinParty('second', 'other')

    expect(room.joinParty('second', 'member')).toBe(false)

    expect(room.partyOf('member')).toEqual(['first', 'member'])
    expect(room.partyOf('second')).toEqual(['second', 'other'])
    room.leaveParty('member')
    expect(room.inParty('first')).toBe(false)
    expect(room.partyOf('second')).toEqual(['second', 'other'])
  })

  it('拒绝已有队员前先验证，不给新邀请人留下单人队', () => {
    const room = new Room()
    room.joinParty('first', 'member')

    expect(room.joinParty('new-host', 'member')).toBe(false)

    expect(room.inParty('new-host')).toBe(false)
    expect(room.parties.size).toBe(1)
    expect(room.partyOf('member')).toEqual(['first', 'member'])
  })

  it('正常入队、队员邀请和满员限制仍然成立', () => {
    const room = new Room()
    expect(room.joinParty('host', 'member')).toBe(true)
    for (let i = 2; i < PARTY_MAX; i++) {
      expect(room.joinParty('member', `member-${i}`)).toBe(true)
    }

    expect(room.joinParty('host', 'overflow')).toBe(false)

    expect(room.partyOf('member')).toHaveLength(PARTY_MAX)
    expect(room.inParty('overflow')).toBe(false)
    expect(room.parties.size).toBe(1)
  })
})

function socialRoom(ids: string[]): Room {
  const room = new Room()
  for (const id of ids) {
    const player = newPlayer(id, id, 'jianshi', room.map)
    const client: ClientCtx = {
      id, token: id, send: () => {}, sendRaw: () => {},
      inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
      inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
    }
    room.addPlayer(player, client)
  }
  return room
}

describe('切磋邀请在入场后失效', () => {
  it('一场切磋结束后不能再用发起者入场前发出的旧邀请开打', () => {
    const room = socialRoom(['a', 'b', 'c'])
    handleDuelRequest(room, 'a', 'b')
    handleDuelRequest(room, 'a', 'c')
    handleDuelAccept(room, 'c')
    expect(room.duelOf('a')?.foeId).toBe('c')

    handleDuelLeave(room, 'a')
    handleDuelAccept(room, 'b')

    expect(room.duelOf('a')).toBeNull()
    expect(room.duelOf('b')).toBeNull()
  })

  it('双方交叉邀战只开始一场，收手后另一封旧邀请不能续场', () => {
    const room = socialRoom(['a', 'b'])
    handleDuelRequest(room, 'a', 'b')
    handleDuelRequest(room, 'b', 'a')
    handleDuelAccept(room, 'b')
    expect(room.duelOf('a')?.foeId).toBe('b')

    handleDuelLeave(room, 'b')
    handleDuelAccept(room, 'a')

    expect(room.duels.size).toBe(0)
  })

  it('成功入场清掉双方收到和发出的邀请，并保留其他玩家的邀请', () => {
    const room = socialRoom(['a', 'b', 'c', 'd', 'e', 'f'])
    handleDuelRequest(room, 'c', 'a')
    handleDuelRequest(room, 'b', 'd')
    handleDuelRequest(room, 'e', 'f')
    handleDuelRequest(room, 'a', 'b')

    handleDuelAccept(room, 'b')

    expect([...room.duelInvites]).toEqual([['f', 'e']])
    expect(room.duelOf('a')?.foeId).toBe('b')
    expect(room.duelOf('b')?.foeId).toBe('a')
    handleDuelAccept(room, 'f')
    expect(room.duelOf('e')?.foeId).toBe('f')
  })

  it('接受失败不撤回发起者给其他玩家的邀请', () => {
    const room = socialRoom(['a', 'b', 'c'])
    handleDuelRequest(room, 'a', 'b')
    handleDuelRequest(room, 'a', 'c')
    room.players.get('b')!.x += DUEL_RANGE + 1

    handleDuelAccept(room, 'b')

    expect(room.duels.size).toBe(0)
    // 距离校验失败不该吞掉 b 自己那封邀请：走回来 / 靠别人挪开就能接着应战。
    // 原来这里期望只剩 c 的邀请，正是「先删再校验」的旧行为
    expect([...room.duelInvites]).toEqual([['b', 'a'], ['c', 'a']])
    handleDuelAccept(room, 'c')
    expect(room.duelOf('a')?.foeId).toBe('c')
  })
})
