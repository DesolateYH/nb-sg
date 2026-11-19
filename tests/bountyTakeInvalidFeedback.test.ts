import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleBountyTake } from '../server/net'
import { BOARD } from '../shared/npc'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.x = BOARD.x
  p.y = BOARD.y
  return { room, p }
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => e.text as string)

describe('接一张不存在的悬赏', () => {
  it('给出明确提示，而不是无声拒绝', () => {
    const { room } = setup()
    handleBountyTake(room, 'p1', 'nope' as never)
    expect(notices(room).some((t) => t.includes('悬赏'))).toBe(true)
  })

  it('合法悬赏照常接到手，不掺入这条提示', () => {
    const { room, p } = setup()
    handleBountyTake(room, 'p1', 'zhuyeqing')
    expect(p.bounty?.id).toBe('zhuyeqing')
    expect(notices(room).some((t) => t.includes('认不出'))).toBe(false)
  })
})
