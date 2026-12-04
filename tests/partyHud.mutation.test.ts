import { describe, expect, it } from 'vitest'
import { hpColor } from '../client/render/hpbar'
import { partyHpRows } from '../client/ui/partyHud'
import { PARTY_MAX } from '../shared/party'

// 变异硬化：默认行数（除自己外最多 PARTY_MAX-1 行）、行数取整与负数/非有限回落、
// 坏输入（非数组、空条目、非字符串 id、重复 id）、最大血量的正数判据、血量夹取与死亡判定边界、死亡行的颜色。
type P = { id: string; nickname: string; hp: number; maxHp: number; dead: boolean }
const p = (id: string, hp = 100, maxHp = 100, dead = false, nickname = id): P => ({ id, nickname, hp, maxHp, dead })

describe('partyHud 变异硬化', () => {
  it('默认最多画 PARTY_MAX-1 行（除自己外），第 4 人不画', () => {
    const roster = [p('a'), p('b'), p('c'), p('d'), p('e')]
    const rows = partyHpRows(['self', 'a', 'b', 'c', 'd', 'e'], roster, 'self')
    expect(rows).toHaveLength(PARTY_MAX - 1)
    expect(rows.map((r) => r.id)).toEqual(['a', 'b', 'c'])
  })

  it('行数上限取整（1.9 行为 1 行）、负数为 0 行、非有限时回落默认', () => {
    const roster = [p('a'), p('b'), p('c')]
    const party = ['self', 'a', 'b', 'c']
    expect(partyHpRows(party, roster, 'self', 1.9)).toHaveLength(1)
    expect(partyHpRows(party, roster, 'self', -1)).toHaveLength(0)
    expect(partyHpRows(party, roster, 'self', NaN)).toHaveLength(PARTY_MAX - 1)
  })

  it('party 或 roster 非数组时整体返回空', () => {
    const roster = [p('a')]
    expect(partyHpRows(null as unknown as string[], roster, 'self')).toEqual([])
    expect(partyHpRows(['a'], null as unknown as P[], 'self')).toEqual([])
  })

  it('跳过空条目、非字符串 id 与重复 id，同 id 只取第一条', () => {
    const roster = [null, { id: 5, nickname: 'x', hp: 1, maxHp: 1, dead: false }, p('a', 100, 100, false, '甲'), p('a', 50, 100, false, '乙')] as unknown as P[]
    const rows = partyHpRows(['a'], roster, 'self')
    expect(rows).toHaveLength(1)
    expect(rows[0].nickname).toBe('甲')
  })

  it('最大血量小于 1 的正数仍是有效快照，按真实比例画', () => {
    const rows = partyHpRows(['a'], [p('a', 0.25, 0.5)], 'self')
    expect(rows[0].ratio).toBeCloseTo(0.5, 9)
  })

  it('血量超过上限时比例夹到 1，负血量归 0 且判死', () => {
    expect(partyHpRows(['a'], [p('a', 150, 100)], 'self')[0].ratio).toBe(1)
    const neg = partyHpRows(['a'], [p('a', -50, 100)], 'self')[0]
    expect(neg.ratio).toBe(0)
    expect(neg.dead).toBe(true)
  })

  it('血量为 NaN 时按 0 处理并判死，血量 0 判死，血量 0.5 仍活着', () => {
    expect(partyHpRows(['a'], [p('a', NaN, 100)], 'self')[0].dead).toBe(true)
    expect(partyHpRows(['a'], [p('a', 0, 100)], 'self')[0].dead).toBe(true)
    const half = partyHpRows(['a'], [p('a', 0.5, 100)], 'self')[0]
    expect(half.dead).toBe(false)
    expect(half.ratio).toBeCloseTo(0.005, 9)
  })

  it('最大血量小于等于 1 的快照条目是否有效按 0 判定（0.5 为有效正数）', () => {
    expect(partyHpRows(['a'], [p('a', 0.25, 0.5)], 'self')).toHaveLength(1)
  })

  it('死亡行的颜色取 0 血色，活人行取满血色', () => {
    expect(partyHpRows(['a'], [p('a', 0, 100)], 'self')[0].color).toBe(hpColor(0))
    expect(partyHpRows(['a'], [p('a', 100, 100)], 'self')[0].color).toBe(hpColor(1))
  })
})
