import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleTravel } from '../server/net'
import { WAYSTATIONS } from '../shared/waystation'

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
  const home = WAYSTATIONS.find((w) => w.id === 'cun')!
  p.x = home.x
  p.y = home.y
  p.wuzhu = 9999
  p.visited = ['cun', 'xigu1']
  return { room, p }
}

const notices = (room: Room) => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => e.text as string)

describe('传送目的地不存在的反馈', () => {
  it('给出明确提示，而不是无声拒绝', () => {
    const { room } = setup()
    handleTravel(room, 'p1', 'nope' as never)
    expect(notices(room).some((t) => t.includes('驿站'))).toBe(true)
  })

  it('合法目的地照常传送，不掺入这条提示', () => {
    const { room, p } = setup()
    const dest = WAYSTATIONS.find((w) => w.id === 'xigu1')!
    handleTravel(room, 'p1', dest.id)
    expect(Math.hypot(p.x - dest.x, p.y - dest.y)).toBeLessThan(90)
    expect(notices(room).some((t) => t.includes('认不出'))).toBe(false)
  })
})
