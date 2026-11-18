import { describe, it, expect } from 'vitest'
import { expToNext, levelProgress } from '../shared/constants'

describe('levelProgress', () => {
  it('剩余量与比例按当前等级的门槛算', () => {
    expect(levelProgress(1, 0)).toMatchObject({ cur: 0, need: 100, remain: 100, ratio: 0 })
    expect(levelProgress(1, 50)).toMatchObject({ cur: 50, need: 100, remain: 50, ratio: 0.5 })
    expect(levelProgress(3, 250)).toMatchObject({ cur: 250, need: 300, remain: 50 })
  })

  it('文本沿用 HUD 现有的「当前 / 门槛」写法，不改玩家看到的数字', () => {
    expect(levelProgress(1, 50).text).toBe('50 / 100')
    // 快照里的坏 exp（>= 门槛）照旧显示原数，比例夹到 1，不偷偷改文案
    expect(levelProgress(1, 500)).toMatchObject({ text: '500 / 100', remain: 0, ratio: 1 })
  })

  it('need 与 expToNext 同口径；坏等级/经验退化到安全值', () => {
    for (const lv of [1, 2, 7, 25]) {
      expect(levelProgress(lv, 0).need).toBe(expToNext(lv))
    }
    expect(levelProgress(NaN, NaN)).toMatchObject({ cur: 0, need: 100, remain: 100, ratio: 0 })
    expect(levelProgress(1, -20)).toMatchObject({ cur: 0, remain: 100 })
    expect(levelProgress(1, 12.9).cur).toBe(12)
  })
})
