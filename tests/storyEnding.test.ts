import { describe, it, expect } from 'vitest'
import { storyEndingLine } from '../shared/storyEnding'

const ALL = [
  'cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
  'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
  'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
]

describe('storyEndingLine 主线通关总结', () => {
  it('全部完成后给出一行：累计五铢与经验，数字为各步奖励之和', () => {
    // 五铢：20+80+100+140+180+170+240+300+400=1630；经验：30+60+80+110+150+140+200+260+360=1390
    expect(storyEndingLine(ALL)).toBe('主线已通关 · 累计 1630 五铢 · 1390 经验')
  })

  it('差一步也不出总结', () => {
    expect(storyEndingLine(ALL.slice(0, -1))).toBe('')
  })

  it('坏输入与空集合为空串', () => {
    expect(storyEndingLine([])).toBe('')
    expect(storyEndingLine(null)).toBe('')
  })
})
