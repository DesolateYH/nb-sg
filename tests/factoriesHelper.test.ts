import { describe, it, expect } from 'vitest'
import { walkable } from '../shared/pathfind'
import { ITEMS } from '../shared/items'
import { makeGrid, openGrid, gridFrom, makeInventory, makeInputSeq, makePlayer } from './helpers/factories'

describe('测试夹具工厂', () => {
  it('makeGrid 尺寸与填充值受控', () => {
    const g = makeGrid(4, 3, 1)
    expect(g.w).toBe(4)
    expect(g.h).toBe(3)
    expect(Array.from(g.cells)).toEqual(Array(12).fill(1))
    expect(Array.from(makeGrid(2, 2, 0).cells)).toEqual([0, 0, 0, 0])
  })

  it('openGrid 全格可走', () => {
    const g = openGrid(3, 2)
    for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) expect(walkable(g, x, y)).toBe(true)
    expect(walkable(g, 3, 0)).toBe(false)
  })

  it('gridFrom 把 . 当通路、# 当墙，越界/错行明确报错', () => {
    const g = gridFrom(['...', '.#.', '...'])
    expect(walkable(g, 1, 0)).toBe(true)
    expect(walkable(g, 1, 1)).toBe(false)
    expect(() => gridFrom(['..', '...'])).toThrow(/ragged/)
    expect(() => gridFrom([])).toThrow(/empty/)
  })

  it('makeInventory 按真实 ITEMS 表建槽且保留顺序', () => {
    const ids = Object.keys(ITEMS) as Array<keyof typeof ITEMS>
    const inv = makeInventory([[ids[0]!, 2], [ids[1]!, 5]])
    expect(inv.map((s) => s.itemId)).toEqual([ids[0], ids[1]])
    expect(inv.map((s) => s.count)).toEqual([2, 5])
  })

  it('makeInventory 拒收未知 itemId 和非正整数数量', () => {
    const id = Object.keys(ITEMS)[0]!
    expect(() => makeInventory([['__nope__' as never, 1]])).toThrow(/unknown itemId/)
    expect(() => makeInventory([[id as never, 0]])).toThrow(/count/)
    expect(() => makeInventory([[id as never, -1]])).toThrow(/count/)
  })

  it('makeInputSeq 产出 seq 严格 1:1 的空输入', () => {
    const inputs = makeInputSeq(5)
    expect(inputs.map((i) => i.seq)).toEqual([0, 1, 2, 3, 4])
    expect(inputs.every((i) => i.cmd === null)).toBe(true)
  })

  it('makePlayer 给可用默认值，并允许覆盖', () => {
    const p = makePlayer({ x: 10, level: 7 })
    expect(p.x).toBe(10)
    expect(p.level).toBe(7)
    expect(p.y).toBe(0)
    expect(p.hp).toBe(p.maxHp)
    expect(p.inventory).toEqual([])
  })
})
