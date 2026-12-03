import { describe, expect, it } from 'vitest'
import { taskHistoryOf, type TaskDoneEntry } from '../shared/guildTaskHistory'

const TODAY = 100

describe('guildTaskHistory 帮会任务完成历史', () => {
  it('统计某任务的总完成次数、最近完成日与近七日次数', () => {
    const entries: TaskDoneEntry[] = [
      { taskId: 't1', day: 90 },
      { taskId: 't1', day: 93 }, // 窗口外（近七日是 94..100）
      { taskId: 't1', day: 94 }, // 窗口内的最早一天
      { taskId: 't1', day: 98 },
      { taskId: 't2', day: 99 },
      { taskId: 't1', day: 100 },
    ]
    expect(taskHistoryOf(entries, 't1', TODAY)).toEqual({ total: 5, lastDay: 100, thisWeek: 3 })
  })

  it('今天之后的记录（时钟偏差或脏数据）不计入', () => {
    const entries: TaskDoneEntry[] = [
      { taskId: 't1', day: 99 },
      { taskId: 't1', day: 101 },
    ]
    expect(taskHistoryOf(entries, 't1', TODAY)).toEqual({ total: 1, lastDay: 99, thisWeek: 1 })
  })

  it('没有记录给全零与 null', () => {
    expect(taskHistoryOf([], 't1', TODAY)).toEqual({ total: 0, lastDay: null, thisWeek: 0 })
    expect(taskHistoryOf(null, 't1', TODAY)).toEqual({ total: 0, lastDay: null, thisWeek: 0 })
  })

  it('非法条目（空对象、日序号非整数）跳过', () => {
    const entries = [
      null,
      { taskId: 't1', day: Number.NaN },
      { taskId: 't1', day: 97 },
    ] as unknown as TaskDoneEntry[]
    expect(taskHistoryOf(entries, 't1', TODAY)).toEqual({ total: 1, lastDay: 97, thisWeek: 1 })
  })
})
