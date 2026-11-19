import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { bumpBounty } from '../server/combatResolve'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup(killed: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  p.bounty = { id: 'zhuyeqing', killed }
  return { room, p }
}

describe('悬赏进度计数', () => {
  it('坏进度值被归一后仍能正常攒满并提示交差', () => {
    const { room, p } = setup(NaN)
    for (let i = 0; i < 5; i++) bumpBounty(room, p)
    expect(p.bounty?.killed).toBe(5)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('交差'))).toBe(true)
  })

  it('负数进度也从 0 起算', () => {
    const { room, p } = setup(-3)
    bumpBounty(room, p)
    expect(p.bounty?.killed).toBe(1)
  })

  it('正常进度照常 +1', () => {
    const { room, p } = setup(2)
    bumpBounty(room, p)
    expect(p.bounty?.killed).toBe(3)
  })
})

