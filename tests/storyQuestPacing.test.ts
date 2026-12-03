import { describe, it, expect } from 'vitest'
import { storyEstimateSeconds, storyEstimateLabel } from '../shared/storyQuestPacing'

describe('主线单步耗时估算', () => {
  it('按目标类型与数量估算秒数：对话 20 秒，击杀/采集每件按单位秒数累计', () => {
    expect(storyEstimateSeconds('cun-kou-feng-sheng')).toBe(20)
    expect(storyEstimateSeconds('zhu-lin-qing-she')).toBe(60)
    expect(storyEstimateSeconds('zhu-sun-xian-liang')).toBe(80)
    expect(storyEstimateSeconds('xi-gu-nan-yuan')).toBe(60)
  })

  it('未知任务返回 0', () => {
    expect(storyEstimateSeconds('nope')).toBe(0)
    expect(storyEstimateSeconds('toString')).toBe(0)
  })

  it('不足一分钟用秒，否则向上取整到分钟', () => {
    expect(storyEstimateLabel('cun-kou-feng-sheng')).toBe('约 20 秒')
    expect(storyEstimateLabel('zhu-lin-qing-she')).toBe('约 1 分钟')
    expect(storyEstimateLabel('zhu-sun-xian-liang')).toBe('约 2 分钟')
  })

  it('未知任务的标签为空串', () => {
    expect(storyEstimateLabel('nope')).toBe('')
  })
})
