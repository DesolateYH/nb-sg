import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleBountyTake } from '../server/net'
import { BOARD } from '../shared/npc'
import { BOUNTIES, type BountyDef } from '../shared/bounty'

function setup(level: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  p.x = BOARD.x
  p.y = BOARD.y
  p.level = level
  return { room, p }
}

const gated = (Object.values(BOUNTIES) as BountyDef[]).find((b) => b.level > 1)!

describe('接悬赏的等级守门', () => {
  it('等级非有限时不接高阶悬赏，不被绕过门槛', () => {
    const { room, p } = setup(NaN)
    handleBountyTake(room, 'p1', gated.id)
    expect(p.bounty).toBeNull()
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('级'))).toBe(true)
  })

  it('等级够时照常接', () => {
    const { room, p } = setup(gated.level)
    handleBountyTake(room, 'p1', gated.id)
    expect(p.bounty).toEqual({ id: gated.id, killed: 0 })
  })
})
