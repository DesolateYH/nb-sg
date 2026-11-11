import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleUseItem } from '../server/net'
import { addItem, countOf } from '../server/inventory'
import { JINCHUANGYAO_HEAL } from '../shared/constants'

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

describe('使用金创药', () => {
  it('回血 100 并消耗一个', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 2)
    p.hp = 20
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(20 + JINCHUANGYAO_HEAL)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
    expect(room.events.some((e) => e.type === 'heal' && e.targetId === 'p1')).toBe(true)
  })

  it('满血时喝金创药不消耗，也不推 0 点回血', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    p.hp = p.maxHp
    handleUseItem(room, 'p1', 0)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
    expect(p.hp).toBe(p.maxHp)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('血量已满'))).toBe(true)
    expect(room.events.some((e) => e.type === 'heal')).toBe(false)
  })

  it('回血不超过上限', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    p.hp = p.maxHp - 10
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(p.maxHp)
  })

  it('用完最后一个后格子消失', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    p.hp = 10
    handleUseItem(room, 'p1', 0)
    expect(p.inventory).toHaveLength(0)
  })

  it('材料类物品用不了，不被消耗', () => {
    const { room, p } = setup()
    addItem(p, 'dongwupi', 1)
    p.hp = 10
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(10)
    expect(countOf(p, 'dongwupi')).toBe(1)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('不能使用'))).toBe(true)
  })

  it('秘籍用不了', () => {
    const { room, p } = setup()
    addItem(p, 'mj_kuangyanyong', 1)
    handleUseItem(room, 'p1', 0)
    expect(countOf(p, 'mj_kuangyanyong')).toBe(1)
  })

  it('空格子、越界格子不会崩', () => {
    const { room } = setup()
    expect(() => handleUseItem(room, 'p1', 0)).not.toThrow()
    expect(() => handleUseItem(room, 'p1', 7)).not.toThrow()
  })

  it('死亡时不能用药', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    p.dead = true
    p.hp = 0
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(0)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
  })

  it('未知 itemId 不崩：当作不能使用', () => {
    const { room, p } = setup()
    p.hp = 10
    p.inventory.push({ itemId: 'nope_xx' as never, count: 1 })
    expect(() => handleUseItem(room, 'p1', 0)).not.toThrow()
    expect(p.inventory).toHaveLength(1)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('不能使用'))).toBe(true)
  })
})
