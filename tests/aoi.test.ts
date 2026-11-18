import { describe, it, expect } from 'vitest'
import { AOI_RADIUS } from '../shared/constants'
import { cullAoi, withinAoi } from '../shared/aoi'
import { cullWorld, buildWorld, runTick } from '../server/loop'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { MOB_SPAWNS } from '../shared/mobs'
import type { ServerMsg } from '../shared/protocol'
import { GATHER_NODES } from '../shared/gather'

function ctx(id: string, sink: ServerMsg[] = []): ClientCtx {
  return {
    id, token: id, send: (m) => sink.push(m), sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

describe('withinAoi', () => {
  it('圆内算见得着，圆外算见不着', () => {
    expect(withinAoi(0, 0, 100, 0, 200)).toBe(true)
    expect(withinAoi(0, 0, 300, 0, 200)).toBe(false)
  })

  it('正好压在半径上算见得着 —— 边界含进来，省得实体在边上闪', () => {
    expect(withinAoi(0, 0, 0, 200, 200)).toBe(true)
  })

  it('判的是欧氏距离而不是方框：对角上 141 已经超出半径 100', () => {
    expect(withinAoi(0, 0, 100, 100, 100)).toBe(false)
    expect(withinAoi(0, 0, 70, 70, 100)).toBe(true)
  })

  it('默认半径就是 AOI_RADIUS', () => {
    expect(withinAoi(0, 0, AOI_RADIUS - 1, 0)).toBe(true)
    expect(withinAoi(0, 0, AOI_RADIUS + 1, 0)).toBe(false)
  })

  it('负半径等于空视野，就算站同一点也看不见', () => {
    expect(withinAoi(0, 0, 10, 0, -50)).toBe(false)
    expect(withinAoi(0, 0, 0, 0, -1)).toBe(false)
    expect(withinAoi(0, 0, 0, 0, -Infinity)).toBe(false)
  })
})

describe('cullAoi', () => {
  it('只留下近的那些，顺序不变', () => {
    const items = [
      { id: 'a', x: 0, y: 0 },
      { id: 'b', x: 5000, y: 0 },
      { id: 'c', x: 10, y: 10 },
    ]
    expect(cullAoi(items, 0, 0).map((i) => i.id)).toEqual(['a', 'c'])
  })

  it('全在圈内时返回的元素是原对象，不复制', () => {
    const items = [{ id: 'a', x: 0, y: 0 }]
    expect(cullAoi(items, 0, 0)[0]).toBe(items[0])
  })

  it('坏条目与非有限坐标不抛错、不入选', () => {
    const items = [null as any, { id: 'a', x: NaN, y: 0 }, { id: 'b', x: 0, y: 0 }]
    expect(cullAoi(items, 0, 0).map((i: any) => i?.id)).toEqual(['b'])
    expect(withinAoi(NaN, 0, 0, 0, 10)).toBe(false)
  })
})

describe('cullWorld', () => {
  const far = AOI_RADIUS + 500

  function world() {
    return {
      tick: 7,
      players: [
        { id: 'near', x: 0, y: 0 },
        { id: 'far', x: far, y: 0 },
      ],
      mobs: [
        { id: 'm-near', x: 100, y: 0 },
        { id: 'm-far', x: far, y: 0 },
      ],
      drops: [{ id: 'd-far', x: far, y: 0 }],
      projectiles: [{ id: 'pr-near', x: 0, y: 50 }],
      fields: [{ id: 'f-far', x: 0, y: far }],
      // 采集点按 id 裁（坐标查静态表），这里给一处真实的 id
      gathered: [GATHER_NODES[0].id],
    // 结构与 buildWorld 的返回值同形；这里只关心 x/y，字段少写不影响裁剪
    } as unknown as ReturnType<typeof buildWorld>
  }

  it('怪 / 掉落 / 弹丸 / 阵法按距离裁掉', () => {
    const c = cullWorld(world(), 0, 0)
    expect(c.mobs.map((m) => m.id)).toEqual(['m-near'])
    expect(c.drops).toEqual([])
    expect(c.projectiles.map((p) => p.id)).toEqual(['pr-near'])
    expect(c.fields).toEqual([])
  })

  /**
   * 这一条是**故意的例外**，不是漏了。
   * SelfNet.party 只发队友 id，昵称要去 players 里查；战绩榜同样遍历 players。
   * 两处都建立在「同一个房间的玩家全在快照里」这条上，裁掉远处的人
   * 会让队友栏变成空名字、榜上少人。人数本来就有 ROOM_CAPACITY 顶着。
   */
  it('玩家一个都不裁 —— 队友栏与战绩榜靠的就是这份全量名单', () => {
    const c = cullWorld(world(), 0, 0)
    expect(c.players.map((p) => p.id)).toEqual(['near', 'far'])
  })

  it('tick 原样带过去', () => {
    expect(cullWorld(world(), 0, 0).tick).toBe(7)
  })

  /**
   * 采集点在快照里只有 id，坐标要回静态表查 —— 这是它和另外四类的区别，
   * 也是唯一一处「裁的东西和被裁的字段不是同一个」的地方。
   */
  it('采集点按它自己的坐标裁，不是按 id 裁', () => {
    const n = GATHER_NODES[0]
    expect(cullWorld(world(), n.x, n.y).gathered).toEqual([n.id])
    expect(cullWorld(world(), 0, 0).gathered).toEqual([])
  })
})

describe('runTick 发出的快照已经裁过', () => {
  it('站在中心村看不到 AOI_RADIUS 之外的怪', () => {
    const room = new Room()
    const sink: ServerMsg[] = []
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    room.addPlayer(p, ctx('p1', sink))

    const near = newMob(MOB_SPAWNS[0])
    near.x = p.x + 100
    near.y = p.y
    room.mobs.set(near.id, near)

    // 图角。**不能直接写 p.x + AOI_RADIUS + 300**：那个坐标在图外，
    // stepMob 的 settle 会把它拽回图里，一 tick 之后就不远了
    const far = newMob({ ...MOB_SPAWNS[1], id: 'faraway', x: 600, y: 600 })
    room.mobs.set(far.id, far)

    runTick(room)
    // 裁的是 tick **之后**的位置，所以基准也取那时候的
    const live = room.mobs.get('faraway')!
    expect(Math.hypot(live.x - p.x, live.y - p.y)).toBeGreaterThan(AOI_RADIUS)

    const snap = sink.find((m) => m.t === 'snapshot')
    if (snap?.t !== 'snapshot') throw new Error('没发快照')
    const ids = snap.mobs.map((m) => m.id)
    expect(ids).toContain(near.id)
    expect(ids).not.toContain('faraway')
  })
})

describe('runTick 空房', () => {
  it('没有客户端时不构建世界快照 —— 不读 gatherCd，仍推进 tick', () => {
    const room = new Room()
    // gatherCd 只被 buildWorld 读（其余读写都在 net.ts 的采集处理里）。
    // 用记录型 trap 顶掉它：runTick 若还去构建世界就会读到，从而暴露浪费。
    const trap = new Map<string, number>()
    let read = false
    const keys = trap.keys.bind(trap)
    trap.keys = () => { read = true; return keys() }
    ;(room as { gatherCd: Map<string, number> }).gatherCd = trap

    expect(() => runTick(room)).not.toThrow()
    expect(read).toBe(false)
    expect(room.tick).toBe(1)
  })
})
