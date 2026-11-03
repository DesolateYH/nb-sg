import { describe, it, expect } from 'vitest'
import {
  ACHIEVEMENTS, achieveCount, achieved, achievedIds, type AchieveInput,
} from '../shared/achievement'
import { WAYSTATIONS } from '../shared/waystation'
import { emptyStats } from '../shared/stats'

const base = (over: Partial<AchieveInput> = {}): AchieveInput => ({
  level: 1, stats: emptyStats(), visited: ['cun'], ...over,
})

describe('成就表', () => {
  it('id 不重名、名字也不重名', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length)
    expect(new Set(ACHIEVEMENTS.map((a) => a.name)).size).toBe(ACHIEVEMENTS.length)
  })

  it('每一条的说明里都写死了数字 —— 「打很多怪」不是一个目标', () => {
    for (const a of ACHIEVEMENTS) {
      expect(/\d/.test(a.desc), `${a.name}: ${a.desc}`).toBe(true)
    }
  })

  it('目标都是正数，进度不会是负的', () => {
    const v = base({ level: 30, stats: { kills: 999, elites: 99, deaths: 9, bounties: 99 } })
    for (const a of ACHIEVEMENTS) {
      for (const inp of [base(), v]) {
        const p = a.progress(inp)
        expect(p.need, a.name).toBeGreaterThan(0)
        expect(p.got, a.name).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('开局一条都没有', () => {
    expect(achievedIds(base())).toEqual([])
    expect(achieveCount(base())).toEqual({ got: 0, all: ACHIEVEMENTS.length })
  })

  it('满配时全部拿到', () => {
    const v = base({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: WAYSTATIONS.map((w) => w.id),
    })
    expect(achieveCount(v).got).toBe(ACHIEVEMENTS.length)
  })

  it('等级三条按门槛依次解锁', () => {
    expect(achievedIds(base({ level: 5 }))).toEqual(['lv5'])
    expect(achievedIds(base({ level: 15 }))).toEqual(['lv5', 'lv15'])
    expect(achievedIds(base({ level: 25 }))).toEqual(['lv5', 'lv15', 'lv25'])
  })

  it('走遍巴郡要九座全到 —— 差一座都不算', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    const one = ACHIEVEMENTS.find((a) => a.id === 'visitAll')!
    expect(achieved(one, base({ visited: all.slice(0, all.length - 1) }))).toBe(false)
    expect(achieved(one, base({ visited: all }))).toBe(true)
  })

  /**
   * 客户端顶部的 visitedCount 是对着 WAYSTATIONS 数的，成就也必须用同一条判据。
   * 直接数 v.visited.length 会把重复 id 与未知 id 都算成驿站。
   */
  it('重复的同一个驿站不凑数', () => {
    const visit5 = ACHIEVEMENTS.find((a) => a.id === 'visit5')!
    const v = base({ visited: ['cun', 'cun', 'cun', 'cun', 'cun'] })
    expect(visit5.progress(v).got).toBe(1)
    expect(achieved(visit5, v)).toBe(false)
  })

  it('未知 id 不凑数 —— 与客户端 visitedCount 同一条判据', () => {
    const visit5 = ACHIEVEMENTS.find((a) => a.id === 'visit5')!
    const v = base({ visited: ['cun', 'nope1', 'nope2', 'nope3', 'nope4'] })
    expect(visit5.progress(v).got).toBe(1)
    expect(achieved(visit5, v)).toBe(false)
  })

  it('九座真驿站仍然算走遍', () => {
    const visitAll = ACHIEVEMENTS.find((a) => a.id === 'visitAll')!
    expect(achieved(visitAll, base({ visited: WAYSTATIONS.map((w) => w.id) }))).toBe(true)
  })

  /**
   * 唯一一条会掉回去的：死一次就归零。别的都是单调增的，
   * 这一条是故意的例外 —— 它要表达的正是「一次都没死」。
   */
  it('未尝一败：死过一次就掉回零，哪怕击杀再多', () => {
    const a = ACHIEVEMENTS.find((x) => x.id === 'noDeath')!
    expect(achieved(a, base({ stats: { kills: 100, elites: 0, deaths: 0, bounties: 0 } }))).toBe(true)
    expect(a.progress(base({ stats: { kills: 500, elites: 0, deaths: 1, bounties: 0 } })).got).toBe(0)
  })

  it('achievedIds 的顺序跟着表走，不随输入变', () => {
    const v = base({ level: 25, stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 } })
    const order = ACHIEVEMENTS.map((a) => a.id).filter((id) => achievedIds(v).includes(id))
    expect(achievedIds(v)).toEqual(order)
  })

  it('是纯函数：同样的输入两次结果相同', () => {
    const v = base({ level: 12, stats: { kills: 60, elites: 2, deaths: 1, bounties: 3 } })
    expect(achievedIds(v)).toEqual(achievedIds(v))
  })
})
