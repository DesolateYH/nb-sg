import { describe, expect, it } from 'vitest'
import { burstGainLine } from '../shared/burstGain'

describe('burstGain 升级后的伤害提升说明', () => {
  it('剑侍从 1 级升到 10 级，10 秒伤害估算增加 470', () => {
    // 1 级：饮血剑舞 200 + 回风拂柳 220 = 420
    // 10 级再加剑刃噬心 220、分光斩影 250，合计 890
    expect(burstGainLine('jianshi', 1, 10, 100)).toBe('升到 10 级，10 秒伤害 +470')
  })

  it('升级没有带来伤害提升时给出说明，非法输入同样', () => {
    expect(burstGainLine('jianshi', 10, 10, 100)).toBe('暂无伤害提升')
    expect(burstGainLine('jianshi', 1, 10, NaN)).toBe('暂无伤害提升')
    expect(burstGainLine('nope' as never, 1, 10, 100)).toBe('暂无伤害提升')
  })
})
