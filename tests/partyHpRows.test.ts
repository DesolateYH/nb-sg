import { describe, expect, it } from 'vitest'
import { hpColor } from '../client/render/hpbar'
import { partyHpRows } from '../client/ui/partyHud'

const roster = [
  { id: 'me', nickname: '我', hp: 50, maxHp: 100, dead: false },
  { id: 'a', nickname: '甲', hp: 90, maxHp: 100, dead: false },
  { id: 'b', nickname: '乙', hp: 20, maxHp: 100, dead: false },
  { id: 'c', nickname: '丙', hp: 100, maxHp: 100, dead: true },
]

describe('partyHpRows — 队伍血条数据', () => {
  it('只列队友（不含自己），按队伍 id 顺序', () => {
    const rows = partyHpRows(['me', 'a', 'b'], roster, 'me')
    expect(rows.map((r) => r.id)).toEqual(['a', 'b'])
    expect(rows.map((r) => r.nickname)).toEqual(['甲', '乙'])
  })

  it('血条比例夹在 0..1，按档给颜色', () => {
    const rows = partyHpRows(['me', 'a', 'b', 'c'], roster, 'me')
    expect(rows[0].ratio).toBeCloseTo(0.9)
    expect(rows[0].color).toBe(hpColor(0.9)) // 复用世界血条同一套色
    expect(rows[1].ratio).toBeCloseTo(0.2)
    expect(rows[1].color).toBe(hpColor(0.2))
    expect(rows[2].ratio).toBe(0) // 死了
    expect(rows[2].dead).toBe(true)
  })

  it('没组队（空数组 / 只有自己）返回空', () => {
    expect(partyHpRows([], roster, 'me')).toEqual([])
    expect(partyHpRows(['me'], roster, 'me')).toEqual([])
  })

  it('坏输入：队伍里不在场的 id、重复 id、坏血量都不产出乱码', () => {
    const rows = partyHpRows(['a', 'a', 'ghost'], [...roster, {
      id: 'ghost', nickname: '幽', hp: NaN, maxHp: 0, dead: false,
    }], 'me')
    expect(rows).toHaveLength(1)
    expect(rows[0].id).toBe('a')
    expect(rows[0].ratio).toBeGreaterThanOrEqual(0)
  })

  it('maxRows 限制行数', () => {
    expect(partyHpRows(['me', 'a', 'b', 'c'], roster, 'me', 1)).toHaveLength(1)
  })
})
