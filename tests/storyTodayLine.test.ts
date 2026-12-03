import { describe, it, expect } from 'vitest'
import { storyTodayLine } from '../shared/storyTodayLine'

const FOUR_DONE = ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi', 'xi-gu-nan-yuan']

describe('storyTodayLine 今日建议一行', () => {
  it('推荐的任务名后括号里给耗时与奖励', () => {
    // 第 1 天轮到「竹笋献粮」：采集 8 件 × 10 秒 = 80 秒，向上取整为 2 分钟；奖励 170 五铢 · 140 经验
    expect(storyTodayLine(FOUR_DONE, 1)).toBe('今日建议：竹笋献粮（约 2 分钟 · 170 五铢 · 140 经验）')
  })

  it('全部完成时为空串', () => {
    const all = [
      'cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
      'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
      'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
    ]
    expect(storyTodayLine(all, 1)).toBe('')
  })
})
