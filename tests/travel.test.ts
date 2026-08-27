import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleTravel, markVisitedStations } from '../server/net'
import { HOME_STATION, WAYSTATIONS, waystationOf } from '../shared/waystation'
import { parseClientMsg } from '../shared/protocol'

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
  return { room, p }
}

/** 站到某座驿站碑前 */
function standAt(p: { x: number; y: number }, id: string): void {
  const w = waystationOf(id)!
  p.x = w.x
  p.y = w.y
}

const noticed = (room: Room, part: string): boolean =>
  room.events.some((e) => e.type === 'notice' && e.text.includes(part))

describe('踏勘', () => {
  it('开局只有中心村驿是踏勘过的 —— 别的得自己走到', () => {
    const { p } = setup()
    expect(p.visited).toEqual([HOME_STATION])
  })

  it('走到碑跟前就记下，并报一句', () => {
    const { room, p } = setup()
    standAt(p, 'xigu3')
    markVisitedStations(room)
    expect(p.visited).toContain('xigu3')
    // 名字从表里取，不写死 —— 驿站的名字按最终坐标的方位算，重跑生成器会变
    expect(noticed(room, waystationOf('xigu3')!.name)).toBe(true)
  })

  it('站着不动不会一秒报十条 —— 记过就不再记', () => {
    const { room, p } = setup()
    standAt(p, 'xigu3')
    markVisitedStations(room)
    room.events = []
    markVisitedStations(room)
    markVisitedStations(room)
    expect(p.visited.filter((v) => v === 'xigu3')).toHaveLength(1)
    expect(room.events).toHaveLength(0)
  })

  it('死人不算踏勘 —— 尸体飘过去不该解锁', () => {
    const { room, p } = setup()
    p.dead = true
    standAt(p, 'xigu3')
    markVisitedStations(room)
    expect(p.visited).not.toContain('xigu3')
  })
})

describe('传送', () => {
  function ready() {
    const s = setup()
    s.p.wuzhu = 999
    s.p.visited = WAYSTATIONS.map((w) => w.id)
    standAt(s.p, HOME_STATION)
    return s
  }

  it('站在驿站前、目的地踏勘过、钱够 —— 人到、钱扣', () => {
    const { room, p } = ready()
    const to = waystationOf('guji3')!
    handleTravel(room, 'p1', 'guji3')
    expect(p.x).toBe(to.x)
    expect(p.y).toBe(to.y)
    expect(p.wuzhu).toBe(999 - to.fee)
  })

  /**
   * 只改 x/y 的话下一子步 advance 照着旧 path 走回去，蓄气不清的话读条走完
   * 会在新地方放出一个朝几百像素外旧落点的技能。回城符踩过同一个坑。
   */
  it('在途的一切一起清掉：路径、落点、锁定、蓄气', () => {
    const { room, p } = ready()
    p.path = [{ x: 1, y: 1 }]
    p.moveTarget = { x: 1, y: 1 }
    p.targetId = 'm1'
    p.castRemain = 0.5
    p.castSlot = 2
    p.castTarget = { x: 1, y: 1 }
    handleTravel(room, 'p1', 'xigu2')
    expect(p.path).toEqual([])
    expect(p.moveTarget).toBe(null)
    expect(p.targetId).toBe(null)
    expect(p.castRemain).toBe(0)
    expect(p.castSlot).toBe(-1)
    expect(p.castTarget).toBe(null)
    expect(p.vx).toBe(0)
    expect(p.vy).toBe(0)
  })

  it('不在任何驿站前发不了车', () => {
    const { room, p } = ready()
    p.x = 100
    p.y = 100
    const before = { x: p.x, y: p.y, wuzhu: p.wuzhu }
    handleTravel(room, 'p1', 'guji3')
    expect({ x: p.x, y: p.y, wuzhu: p.wuzhu }).toEqual(before)
    expect(noticed(room, '驿站')).toBe(true)
  })

  it('没踏勘过的地方去不了 —— 这是探索这件事唯一的支点', () => {
    const { room, p } = ready()
    p.visited = [HOME_STATION]
    handleTravel(room, 'p1', 'guji3')
    expect(p.x).toBe(waystationOf(HOME_STATION)!.x)
    expect(noticed(room, '还没到过')).toBe(true)
  })

  it('钱不够不发车，也不扣钱', () => {
    const { room, p } = ready()
    p.wuzhu = 1
    handleTravel(room, 'p1', 'guji3')
    expect(p.wuzhu).toBe(1)
    expect(p.x).toBe(waystationOf(HOME_STATION)!.x)
    expect(noticed(room, '五铢不够')).toBe(true)
  })

  it('传到自己脚下这一座 = 白扣一笔钱，直接拒掉', () => {
    const { room, p } = ready()
    handleTravel(room, 'p1', HOME_STATION)
    expect(p.wuzhu).toBe(999)
    expect(noticed(room, '就在')).toBe(true)
  })

  it('死人不能发车', () => {
    const { room, p } = ready()
    p.dead = true
    handleTravel(room, 'p1', 'guji3')
    expect(p.x).toBe(waystationOf(HOME_STATION)!.x)
  })

  it('不存在的 id 一声不响地拒掉 —— 它只可能来自伪造的消息', () => {
    const { room, p } = ready()
    handleTravel(room, 'p1', '__proto__')
    expect(p.wuzhu).toBe(999)
    expect(p.x).toBe(waystationOf(HOME_STATION)!.x)
  })
})

describe('协议层', () => {
  it('travel 只收表里的 id', () => {
    expect(parseClientMsg('{"t":"travel","to":"guji3"}')).toEqual({ t: 'travel', to: 'guji3' })
    expect(parseClientMsg('{"t":"travel","to":"__proto__"}')).toBe(null)
    expect(parseClientMsg('{"t":"travel","to":123}')).toBe(null)
    expect(parseClientMsg('{"t":"travel"}')).toBe(null)
  })
})
