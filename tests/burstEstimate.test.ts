import { describe, expect, it } from 'vitest'
import { burstDamageOver } from '../shared/burstEstimate'

describe('burstEstimate 按冷却打满的伤害估算', () => {
  it('剑侍 1 级两招，基础 100 点，10 秒内各出招按冷却次数累加', () => {
    // 饮血剑舞 冷却 7 秒、倍率 1.0：0 秒和 7 秒各一次，共 200
    // 回风拂柳 冷却 6 秒、倍率 1.1：0 秒和 6 秒各一次，共 220
    expect(burstDamageOver('jianshi', 1, 100, 10)).toBe(420)
  })

  it('0 秒只算每招起手一次；非法输入返回 0', () => {
    expect(burstDamageOver('jianshi', 1, 100, 0)).toBe(210)
    expect(burstDamageOver('jianshi', 1, NaN, 10)).toBe(0)
    expect(burstDamageOver('jianshi', 1, 100, -3)).toBe(0)
    expect(burstDamageOver('nope' as never, 1, 100, 10)).toBe(0)
  })

  it('治疗与增益招式不计入伤害', () => {
    expect(burstDamageOver('xianshushi', 1, 100, 0)).toBe(0)
  })
})
