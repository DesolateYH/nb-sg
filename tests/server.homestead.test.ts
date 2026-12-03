import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import {
  handleHomesteadExpand, handleHomesteadPlace, handleHomesteadRemove, handleHomesteadUpgrade,
} from '../server/net'
import { expansionCost } from '../shared/homestead/expansion'

function setup(wuzhu: number, expansions = 0) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  const ctx: ClientCtx = {
    id: 'p1', token: 'p1', send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
  room.addPlayer(p, ctx)
  p.wuzhu = wuzhu
  p.homestead = { buildings: [], expansions }
  return { room, p }
}

describe('家园服务端结算', () => {
  it('摆一栋：扣目录造价、写回布局、发 notice', () => {
    const { room, p } = setup(1000, 8)
    handleHomesteadPlace(room, 'p1', 'zhuzhai', 4, 4)
    expect(p.homestead.buildings).toEqual([{ id: 'zhuzhai', gx: 4, gy: 4, level: 1 }])
    expect(p.wuzhu).toBe(800)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('主宅'))).toBe(true)
  })

  it('钱不够：只发提示，布局与钱都不动', () => {
    const { room, p } = setup(10, 8)
    handleHomesteadPlace(room, 'p1', 'zhuzhai', 4, 4)
    expect(p.homestead.buildings).toEqual([])
    expect(p.wuzhu).toBe(10)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('五铢'))).toBe(true)
  })

  it('升级按 upgradeCost 扣款，拆掉不退钱', () => {
    const { room, p } = setup(5000, 8)
    handleHomesteadPlace(room, 'p1', 'zhuzhai', 4, 4)
    const before = p.wuzhu
    handleHomesteadUpgrade(room, 'p1', 4, 4)
    expect(p.homestead.buildings[0].level).toBe(2)
    expect(p.wuzhu).toBeLessThan(before)
    const afterUpgrade = p.wuzhu
    handleHomesteadRemove(room, 'p1', 5, 5)
    expect(p.homestead.buildings).toEqual([])
    expect(p.wuzhu).toBe(afterUpgrade)
  })

  it('扩建按 expansionCost 扣款，满级后拒绝', () => {
    const { room, p } = setup(99999, 0)
    const cost = expansionCost(1)
    handleHomesteadExpand(room, 'p1')
    expect(p.homestead.expansions).toBe(1)
    expect(p.wuzhu).toBe(99999 - cost)
    p.homestead = { buildings: [], expansions: 8 }
    handleHomesteadExpand(room, 'p1')
    expect(p.homestead.expansions).toBe(8)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('满级'))).toBe(true)
  })

  it('未知建筑 / 坏坐标不会进状态', () => {
    const { room, p } = setup(99999, 8)
    handleHomesteadPlace(room, 'p1', 'toString' as never, 4, 4)
    handleHomesteadPlace(room, 'p1', 'zhuzhai', 1.5, 4)
    expect(p.homestead.buildings).toEqual([])
    expect(p.wuzhu).toBe(99999)
  })
})
