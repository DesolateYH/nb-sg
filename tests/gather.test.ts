import { describe, it, expect } from 'vitest'
import {
  GATHER_MAX, GATHER_MIN, GATHER_NODES, GATHER_RANGE, GATHER_RESPAWN_S,
  gatherNodeOf, isGatherId, nearGatherNode,
} from '../shared/gather'
import { BAJUN_EAST, blocked, cellOf, ringAt, walkGrid } from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { WAYSTATIONS } from '../shared/waystation'
import { BUYBACK } from '../shared/npc'
import { ITEMS } from '../shared/items'
import type { ItemId } from '../shared/types'
import { walkable } from '../shared/pathfind'
import { CENTER_X, CENTER_Y, PATROL_RADIUS, PLAYER_R } from '../shared/constants'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleGather, tickGatherNodes } from '../server/net'
import { rollDrops } from '../server/spawner'
import { countOf } from '../server/inventory'
import { buildWorld } from '../server/loop'
import { parseClientMsg } from '../shared/protocol'
import { bountyOf } from '../shared/bounty'

const MAP = BAJUN_EAST
const WANT_RING: Record<string, string> = {
  zhusun: 'bamboo', lugen: 'creek', canyu: 'ruins', chitiekuang: 'scree',
}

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

function standAt(p: { x: number; y: number }, id: string): void {
  const n = gatherNodeOf(id)!
  p.x = n.x
  p.y = n.y
}

const noticed = (room: Room, part: string): boolean =>
  room.events.some((e) => e.type === 'notice' && e.text.includes(part))

describe('采集点的位置', () => {
  it('四十四处，四带各十一处', () => {
    expect(GATHER_NODES).toHaveLength(44)
    for (const item of Object.keys(WANT_RING)) {
      expect(GATHER_NODES.filter((n) => n.item === item), item).toHaveLength(11)
    }
  })

  it('id 不重名', () => {
    expect(new Set(GATHER_NODES.map((n) => n.id)).size).toBe(GATHER_NODES.length)
  })

  it('每一处都站得进去，格子也可通行', () => {
    const g = walkGrid(MAP)
    for (const n of GATHER_NODES) {
      expect(blocked(MAP, n.x, n.y, PLAYER_R), n.id).toBe(false)
      const c = cellOf(n.x, n.y)
      expect(walkable(g, c.cx, c.cy), n.id).toBe(true)
    }
  })

  it('产的东西和所在地带对得上 —— 竹林里长笋、乱石岗里出矿', () => {
    for (const n of GATHER_NODES) {
      expect(ringAt(n.x, n.y), `${n.id}(${n.item})`).toBe(WANT_RING[n.item])
    }
  })

  /**
   * 落在巡逻圆里的话，「路过顺手收一把」就变成「先打完一窝怪再收」。
   * 采集要的正是那个不用打架的口子。
   */
  it('不落在任何刷怪点的巡逻圆里', () => {
    for (const n of GATHER_NODES) {
      for (const s of MOB_SPAWNS) {
        expect(Math.hypot(n.x - s.x, n.y - s.y), `${n.id} × ${s.id}`)
          .toBeGreaterThanOrEqual(PATROL_RADIUS + 60)
      }
    }
  })

  it('两两拉得开，也不贴着驿站碑', () => {
    for (let i = 0; i < GATHER_NODES.length; i++) {
      for (let j = i + 1; j < GATHER_NODES.length; j++) {
        const a = GATHER_NODES[i]
        const b = GATHER_NODES[j]
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} × ${b.id}`)
          .toBeGreaterThanOrEqual(260)
      }
      for (const w of WAYSTATIONS) {
        expect(Math.hypot(GATHER_NODES[i].x - w.x, GATHER_NODES[i].y - w.y))
          .toBeGreaterThanOrEqual(150)
      }
    }
  })

  it('村里不长笋 —— 出生点周围留空', () => {
    for (const n of GATHER_NODES) {
      expect(Math.hypot(n.x - CENTER_X, n.y - CENTER_Y), n.id).toBeGreaterThanOrEqual(260)
    }
  })
})

describe('采集物本身', () => {
  it('四样都是材料，而且货郎都收', () => {
    for (const item of Object.keys(WANT_RING) as ItemId[]) {
      expect(ITEMS[item].kind, item).toBe('material')
      expect(BUYBACK[item], item).toBeGreaterThan(0)
    }
  })

  /**
   * 采集没有风险，收益就该低一档 —— 不然打怪的理由会被它顶掉。
   * 判据取「同带那只怪掉的材料」：竹林的小毒囊 12、溪谷的动物皮 15、
   * 古迹的貂皮 40。
   */
  it('价钱越外越贵，但都压在同带掉落材料之下', () => {
    expect(BUYBACK.zhusun).toBeLessThan(BUYBACK.xiaoducang)
    expect(BUYBACK.lugen).toBeLessThan(BUYBACK.qingshedan)
    expect(BUYBACK.canyu).toBeLessThan(BUYBACK.diaopi)
    expect(BUYBACK.zhusun).toBeLessThan(BUYBACK.lugen)
    expect(BUYBACK.lugen).toBeLessThan(BUYBACK.canyu)
    expect(BUYBACK.canyu).toBeLessThan(BUYBACK.chitiekuang)
  })
})

describe('nearGatherNode', () => {
  it('站在点上认得出来', () => {
    const n = GATHER_NODES[0]
    expect(nearGatherNode(n.x, n.y)?.id).toBe(n.id)
  })

  it('刚好在范围边上算站到了，出去一点就不算', () => {
    const n = GATHER_NODES[0]
    expect(nearGatherNode(n.x + GATHER_RANGE, n.y)?.id).toBe(n.id)
    expect(nearGatherNode(n.x + GATHER_RANGE + 1, n.y)).toBe(null)
  })

  it('荒郊野外返回 null', () => {
    expect(nearGatherNode(1, 1)).toBe(null)
  })

  it('NaN 坐标返回 null，不是随便一处采集点', () => {
    expect(nearGatherNode(NaN, 2400)).toBe(null)
    expect(nearGatherNode(2400, NaN)).toBe(null)
    expect(nearGatherNode(NaN, NaN)).toBe(null)
  })
})

describe('采集', () => {
  it('站在点上按一下就进包，数量落在区间里', () => {
    const { room, p } = setup()
    const n = GATHER_NODES[0]
    standAt(p, n.id)
    handleGather(room, 'p1', n.id)
    const got = countOf(p, n.item)
    expect(got).toBeGreaterThanOrEqual(GATHER_MIN)
    expect(got).toBeLessThanOrEqual(GATHER_MAX)
    expect(noticed(room, ITEMS[n.item].name)).toBe(true)
  })

  it('收完进冷却，再按没有第二份', () => {
    const { room, p } = setup()
    const n = GATHER_NODES[0]
    standAt(p, n.id)
    handleGather(room, 'p1', n.id)
    const first = countOf(p, n.item)
    room.events = []
    handleGather(room, 'p1', n.id)
    expect(countOf(p, n.item)).toBe(first)
    expect(noticed(room, '还没长')).toBe(true)
  })

  it('等满 GATHER_RESPAWN_S 就长回来', () => {
    const { room, p } = setup()
    const n = GATHER_NODES[0]
    standAt(p, n.id)
    handleGather(room, 'p1', n.id)
    const first = countOf(p, n.item)
    // 按 tick 推进：一 tick 0.05 秒
    for (let i = 0; i < GATHER_RESPAWN_S * 20 + 1; i++) tickGatherNodes(room)
    handleGather(room, 'p1', n.id)
    expect(countOf(p, n.item)).toBeGreaterThan(first)
  })

  it('离得远收不到', () => {
    const { room, p } = setup()
    const n = GATHER_NODES[0]
    p.x = n.x + GATHER_RANGE + 50
    p.y = n.y
    handleGather(room, 'p1', n.id)
    expect(countOf(p, n.item)).toBe(0)
    expect(noticed(room, '太远')).toBe(true)
  })

  it('按的是这一处、站的是那一处 —— 按 id 判，不按「最近的那处」判', () => {
    const { room, p } = setup()
    const here = GATHER_NODES[0]
    const there = GATHER_NODES.find((n) => n.item !== here.item)!
    standAt(p, here.id)
    handleGather(room, 'p1', there.id)
    expect(countOf(p, there.item)).toBe(0)
  })

  it('死人不能采', () => {
    const { room, p } = setup()
    const n = GATHER_NODES[0]
    standAt(p, n.id)
    p.dead = true
    handleGather(room, 'p1', n.id)
    expect(countOf(p, n.item)).toBe(0)
  })

  it('不存在的 id 一声不响地拒掉', () => {
    const { room, p } = setup()
    standAt(p, GATHER_NODES[0].id)
    handleGather(room, 'p1', '__proto__')
    expect(room.events).toHaveLength(0)
  })
})

describe('采集推进悬赏', () => {
  it('收到的件数直接进进度 —— 一次收 3 株就 +3', () => {
    const { room, p } = setup()
    p.level = 10
    p.bounty = { id: 'zhusun', killed: 0 }
    const n = GATHER_NODES.find((x) => x.item === 'zhusun')!
    standAt(p, n.id)
    handleGather(room, 'p1', n.id)
    expect(p.bounty.killed).toBe(countOf(p, 'zhusun'))
    expect(p.bounty.killed).toBeGreaterThan(0)
  })

  it('收的不是这张要的东西，进度不动', () => {
    const { room, p } = setup()
    p.level = 10
    p.bounty = { id: 'chitiekuang', killed: 0 }
    const n = GATHER_NODES.find((x) => x.item === 'zhusun')!
    standAt(p, n.id)
    handleGather(room, 'p1', n.id)
    expect(p.bounty.killed).toBe(0)
  })

  it('够数了就不再往上涨 —— 溢出的份数不该记进去', () => {
    const { room, p } = setup()
    p.level = 10
    const need = bountyOf('zhusun')!.need
    p.bounty = { id: 'zhusun', killed: need }
    const n = GATHER_NODES.find((x) => x.item === 'zhusun')!
    standAt(p, n.id)
    handleGather(room, 'p1', n.id)
    expect(p.bounty.killed).toBe(need)
  })
})

describe('协议与快照', () => {
  it('gather 只收表里的 id', () => {
    const id = GATHER_NODES[0].id
    expect(parseClientMsg(`{"t":"gather","id":"${id}"}`)).toEqual({ t: 'gather', id })
    expect(parseClientMsg('{"t":"gather","id":"__proto__"}')).toBe(null)
    expect(parseClientMsg('{"t":"gather","id":42}')).toBe(null)
    expect(parseClientMsg('{"t":"gather"}')).toBe(null)
  })

  /**
   * 只发**收完了的那几处**：四十四处里绝大多数时候都是长着的，
   * 发「长着的」等于每 tick 重复一份静态表。客户端默认全长着，
   * 收到谁在冷却就把谁画成空的。
   */
  it('快照只带冷却中的采集点，且按视野裁过', () => {
    const { room, p } = setup()
    const n = GATHER_NODES[0]
    standAt(p, n.id)
    expect(buildWorld(room).gathered).toEqual([])
    handleGather(room, 'p1', n.id)
    expect(buildWorld(room).gathered).toEqual([n.id])
  })
})

/**
 * 掉落滚动数值边界（elite.test.ts 不在本轮独占 scope 内，借世界层测试文件安放此例）。
 * rand 是可注入的：测试替身经常返回 1 去逼临界，这时不夹的话
 * min + floor(1 * (max - min + 1)) = max + 1，掉得比表里写的还多。
 */
describe('掉落滚动的数值边界', () => {
  it('概率判定用掉一次 rand 后第二次恰好返回 1，数量仍落在 [min,max] 内', () => {
    const seq = [0, 1]
    let i = 0
    const rand = () => seq[Math.min(i++, seq.length - 1)]
    const drops = rollDrops('hongdiao', rand, false)
    const wuzhu = drops.filter((d) => d.itemId === 'wuzhu')
    expect(wuzhu).toHaveLength(1)
    expect(wuzhu[0].count).toBeGreaterThanOrEqual(20)
    expect(wuzhu[0].count).toBeLessThanOrEqual(40)
  })

  it('未知怪类型返回空掉落而不是读 undefined.drops 抛错', () => {
    // m.type 来自怪状态（可被坏存档污染），结算时撞上未知类型不该中断整个 tick
    expect(rollDrops('不存在的怪' as any, () => 0, false)).toEqual([])
  })
})
