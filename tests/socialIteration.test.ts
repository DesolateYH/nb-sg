import { describe, expect, it } from 'vitest'
import { Room } from '../server/room'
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
