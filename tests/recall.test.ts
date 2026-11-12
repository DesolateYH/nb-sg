import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleUseItem } from '../server/net'
import { addItem, countOf } from '../server/inventory'
import { ITEMS } from '../shared/items'
import { driftMode } from '../client/net/Reconciler'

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

describe('道具效果表', () => {
  it('能用的和有效果的是同一批 —— 两处各说一套的话，'
    + '会出现「看得见按钮、点了什么都不发生」的道具', () => {
    for (const def of Object.values(ITEMS)) {
      expect(def.use !== undefined).toBe(def.kind === 'consumable')
    }
  })

  it('回城符是消耗品 —— 它原来挂在 material 下，掉了也用不了', () => {
    expect(ITEMS.huichengfu.kind).toBe('consumable')
    expect(ITEMS.huichengfu.use).toEqual({ kind: 'recall' })
  })
})

describe('回城符', () => {
  it('传送回中心村并消耗一个', () => {
    const { room, p } = setup()
    addItem(p, 'huichengfu', 2)
    p.x = 2100
    p.y = 400
    handleUseItem(room, 'p1', 0)
    expect(p.x).toBe(room.map.spawnX)
    expect(p.y).toBe(room.map.spawnY)
    expect(countOf(p, 'huichengfu')).toBe(1)
  })

  it('把在途的路径与锁定的目标一起清掉 —— 留着的话人回了城，'
    + '下一子步又照着旧路径往原地走回去', () => {
    const { room, p } = setup()
    addItem(p, 'huichengfu', 1)
    p.x = 2100
    p.y = 400
    p.path = [{ x: 2200, y: 400 }]
    p.moveTarget = { x: 2200, y: 400 }
    p.targetId = 'm1'
    handleUseItem(room, 'p1', 0)
    expect(p.path).toEqual([])
    expect(p.moveTarget).toBeNull()
    expect(p.targetId).toBeNull()
  })

  it('蓄气中用掉的话蓄气一并中断 —— 否则读条走完会在中心村放出一个'
    + '朝着旧落点的技能', () => {
    const { room, p } = setup()
    addItem(p, 'huichengfu', 1)
    p.castRemain = 0.8
    p.castSlot = 2
    p.castTarget = { x: 2200, y: 400 }
    handleUseItem(room, 'p1', 0)
    expect(p.castRemain).toBe(0)
    expect(p.castSlot).toBe(-1)
    expect(p.castTarget).toBeNull()
  })

  it('报一条提示 —— 瞬移没有任何画面反馈的话读作卡了一下', () => {
    const { room, p } = setup()
    addItem(p, 'huichengfu', 1)
    handleUseItem(room, 'p1', 0)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('中心村'))).toBe(true)
  })

  it('死着用不了', () => {
    const { room, p } = setup()
    addItem(p, 'huichengfu', 1)
    p.dead = true
    p.x = 2100
    handleUseItem(room, 'p1', 0)
    expect(p.x).toBe(2100)
    expect(countOf(p, 'huichengfu')).toBe(1)
  })
})

describe('driftMode', () => {
  it('几像素的偏差直接忽略 —— 每帧都平滑一次的话画面永远在追', () => {
    expect(driftMode(1)).toBe('ignore')
  })

  it('几十像素平滑追上 —— 丢包补上时的正常纠偏', () => {
    expect(driftMode(40)).toBe('smooth')
  })

  it('几百像素直接吸附 —— 回城符是瞬移，平滑追的话人会用 100ms '
    + '横穿整张地图，读起来像开了挂', () => {
    expect(driftMode(1100)).toBe('snap')
  })

  it('非有限纠偏距离直接忽略 —— 量不出来就不该动，smooth 会把人往 NaN 里插', () => {
    expect(driftMode(NaN)).toBe('ignore')
    expect(driftMode(Infinity)).toBe('ignore')
    expect(driftMode(-Infinity)).toBe('ignore')
  })
})
