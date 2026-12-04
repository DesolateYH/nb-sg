import { describe, expect, it } from 'vitest'
import { taskHistoryOf } from '../shared/guildTaskHistory'

describe('guildTaskHistory 变异硬化', () => {
  it('第 0 天完成的任务仍记为最近完成日（0 不是「从未完成」）', () => {
    expect(taskHistoryOf([{ taskId: 't', day: 0 }], 't', 3)).toEqual({ total: 1, lastDay: 0, thisWeek: 1 })
  })
})
