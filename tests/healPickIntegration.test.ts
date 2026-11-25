import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { pickHealTarget, type HealCandidate } from '../shared/combat'
import { bestHealPick, type HealPickRank } from '../shared/healPick'

const cand = (id: string, hp: number, x: number): HealCandidate =>
  ({ id, x, y: 0, hp, maxHp: 100, dead: false })

/** pickHealTarget 与平局裁决helper 的一致性，以及接线审计。 */
describe('healPick 接入 pickHealTarget', () => {
  it('典型平局集合两端选同一个人', () => {
    const list = [cand('c', 10, 30), cand('a', 10, 30), cand('b', 10, 10)]
    const got = pickHealTarget(list, 0, 0, 100)
    const ranks: HealPickRank[] = list.map((c) => ({ id: c.id, hp: c.hp, score: c.x * c.x, exact: 0 }))
    expect(got).toBe(bestHealPick(ranks))
    expect(got).toBe('b')
  })

  it('排列无关：同一集合任意顺序都选中同一个人', () => {
    const list = [cand('c', 10, 30), cand('a', 10, 30), cand('b', 10, 10)]
    const winner = pickHealTarget(list, 0, 0, 100)
    for (const perm of [
      [list[1], list[0], list[2]], [list[2], list[1], list[0]],
    ]) expect(pickHealTarget(perm, 0, 0, 100)).toBe(winner)
  })

  it('源码接线：combat.ts 用 bestHealPick，不再手写四级比较块', () => {
    const src = readFileSync(new URL('../shared/combat.ts', import.meta.url), 'utf8')
    expect(src).toMatch(/from '\.\/healPick'/)
    expect(src).toMatch(/\bbestHealPick\(/)
    expect(src).not.toMatch(/bestHp/)
  })
})
