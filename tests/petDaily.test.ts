import { describe, it, expect } from 'vitest'
import {
  petDayIndex,
  petDailyTasks,
  petDailyProgress,
  PET_DAILY_BONUS,
  PET_DAILY_TASK_COUNT,
} from '../shared/petDaily'

const DAY_MS = 86400000

describe('petDayIndex 按 UTC 日切的日序号', () => {
  it('同一天内的时间戳得到同一序号', () => {
    expect(petDayIndex(0)).toBe(0)
    expect(petDayIndex(DAY_MS - 1)).toBe(0)
    expect(petDayIndex(DAY_MS)).toBe(1)
  })

  it('非有限或负的时间戳按第 0 天处理', () => {
    expect(petDayIndex(Number.NaN)).toBe(0)
    expect(petDayIndex(Number.POSITIVE_INFINITY)).toBe(0)
    expect(petDayIndex(-DAY_MS)).toBe(0)
    expect(petDayIndex('123')).toBe(0)
  })
})

describe('petDailyTasks 每日协作任务', () => {
  it('每天固定给出三条互不相同的任务', () => {
    const tasks = petDailyTasks(3)
    expect(tasks.length).toBe(PET_DAILY_TASK_COUNT)
    expect(new Set(tasks.map((t) => t.key)).size).toBe(PET_DAILY_TASK_COUNT)
  })

  it('同一天的结果确定，多次调用一致', () => {
    expect(petDailyTasks(7)).toEqual(petDailyTasks(7))
  })

  it('相邻两天的任务组合不同', () => {
    const a = petDailyTasks(0).map((t) => t.key).join(',')
    const b = petDailyTasks(1).map((t) => t.key).join(',')
    expect(a).not.toBe(b)
  })

  it('非法日序号与第 0 天得到相同任务', () => {
    expect(petDailyTasks(-4)).toEqual(petDailyTasks(0))
    expect(petDailyTasks(Number.NaN)).toEqual(petDailyTasks(0))
    expect(petDailyTasks(2.7)).toEqual(petDailyTasks(2))
  })

  it('每条任务的目标数为正整数', () => {
    for (let d = 0; d < 12; d++) {
      for (const t of petDailyTasks(d)) {
        expect(Number.isInteger(t.target)).toBe(true)
        expect(t.target).toBeGreaterThan(0)
      }
    }
  })
})

describe('petDailyProgress 每日进度', () => {
  const tasks = petDailyTasks(0)

  it('没有任何计数时一条都没完成', () => {
    const p = petDailyProgress(0, {})
    expect(p.rows.every((r) => r.done === 0 && r.complete === false)).toBe(true)
    expect(p.allDone).toBe(false)
    expect(p.bonus).toBe(0)
  })

  it('完成度封顶在目标数，超出不溢出', () => {
    const first = tasks[0]
    const p = petDailyProgress(0, { [first.key]: first.target + 50 })
    const row = p.rows.find((r) => r.key === first.key)
    expect(row?.done).toBe(first.target)
    expect(row?.complete).toBe(true)
  })

  it('三条全部完成才发放每日奖励', () => {
    const counters: Record<string, number> = {}
    for (const t of tasks) counters[t.key] = t.target
    const p = petDailyProgress(0, counters)
    expect(p.allDone).toBe(true)
    expect(p.bonus).toBe(PET_DAILY_BONUS)
  })

  it('差一条未完成时不发奖励', () => {
    const counters: Record<string, number> = {}
    for (const t of tasks.slice(1)) counters[t.key] = t.target
    const p = petDailyProgress(0, counters)
    expect(p.allDone).toBe(false)
    expect(p.bonus).toBe(0)
  })

  it('负数、NaN 与非数字计数按 0 处理，不抛错', () => {
    const p = petDailyProgress(0, {
      [tasks[0].key]: -3,
      [tasks[1].key]: Number.NaN,
      [tasks[2].key]: '9',
    })
    expect(p.rows.every((r) => r.done === 0)).toBe(true)
  })

  it('非对象的计数输入按空计数处理', () => {
    expect(petDailyProgress(0, null).allDone).toBe(false)
    expect(petDailyProgress(0, 'x').rows.every((r) => r.done === 0)).toBe(true)
  })

  it('原型链键不会被当成任务计数', () => {
    const p = petDailyProgress(0, { toString: 999, constructor: 999 })
    expect(p.rows.every((r) => r.done === 0)).toBe(true)
  })
})
