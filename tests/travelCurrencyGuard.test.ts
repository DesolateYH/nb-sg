import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleTravel } from '../server/net'
import { WAYSTATIONS, HOME_STATION } from '../shared/waystation'

function setup(wuzhu: number) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  const here = WAYSTATIONS.find((w) => w.id === HOME_STATION)!
  const dest = WAYSTATIONS[1]
  p.x = here.x
  p.y = here.y
  p.visited = [HOME_STATION, dest.id]
  p.wuzhu = wuzhu
  return { room, p, dest, here }
}

describe('发车费用的数值守门', () => {
  it('五铢非有限时不放行，不把人白送到目的地', () => {
    const { room, p, dest, here } = setup(NaN)
    handleTravel(room, 'p1', dest.id)
    expect(p.x).toBe(here.x)
    expect(p.y).toBe(here.y)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('五铢不够'))).toBe(true)
  })

  it('五铢够时照常发车并扣款', () => {
    const { room, p, dest } = setup(100)
    handleTravel(room, 'p1', dest.id)
    expect(p.x).toBe(dest.x)
    expect(p.y).toBe(dest.y)
    expect(p.wuzhu).toBe(100 - dest.fee)
  })
})
