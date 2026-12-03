import { describe, it, expect } from 'vitest'
import { taskBoardLines } from '../shared/guildTaskBoard'

describe('帮会本周任务看板（guildTaskBoard）', () => {
  it('每条本周任务一行：名字、进度、奖励，与 taskSummary 同口径', () => {
    const lines = taskBoardLines(0, 3, { patrol: 4, gather: 2 })
    expect(lines).toEqual([
      '巡逻巴郡 4/10 · 贡献 +20 · 资金 +500',
      '采集贡品 2/5 · 贡献 +30 · 资金 +800',
    ])
  })

  it('任务进度达标的那一行追加「已完成」标记', () => {
    const lines = taskBoardLines(0, 3, { patrol: 10, gather: 5 })
    expect(lines[0]).toBe('巡逻巴郡 10/10 · 贡献 +20 · 资金 +500 · 已完成')
    expect(lines[1]).toBe('采集贡品 5/5 · 贡献 +30 · 资金 +800 · 已完成')
  })

  it('没有计数（null）时全部按 0 进度显示', () => {
    const lines = taskBoardLines(0, 3, null)
    expect(lines.length).toBe(2)
    expect(lines.every((l) => l.includes(' 0/'))).toBe(true)
    expect(lines.some((l) => l.includes('已完成'))).toBe(false)
  })

  it('非法计数值（字符串、NaN、负数）一律按 0 计，不误报完成', () => {
    const lines = taskBoardLines(0, 3, { patrol: '10', gather: NaN } as unknown as Record<string, number>)
    expect(lines[0]).toContain('巡逻巴郡 0/10')
    expect(lines[1]).toContain('采集贡品 0/5')
    expect(taskBoardLines(0, 3, { patrol: -3 })[0]).toContain('巡逻巴郡 0/10')
  })

  it('本周未轮到的任务计数被忽略，不会多出一行', () => {
    const lines = taskBoardLines(0, 3, { elite: 1 })
    expect(lines.length).toBe(2)
    expect(lines.some((l) => l.includes('讨伐精英'))).toBe(false)
  })

  it('周序号非法或等级无任务时给空数组，不抛错', () => {
    expect(taskBoardLines(-1, 3, { patrol: 10 })).toEqual([])
    expect(taskBoardLines(0, 0, { patrol: 10 })).toEqual([])
    expect(() => taskBoardLines(NaN, 3, null)).not.toThrow()
  })
})
