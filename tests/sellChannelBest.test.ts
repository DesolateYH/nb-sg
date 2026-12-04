import { describe, expect, it } from 'vitest'
import { sellChannelBest } from '../shared/sellChannel'

describe('sellChannelBest 同一件货摆摊 / 寄售 / 卖给货郎，哪条每件到手最多', () => {
  it('摆摊到手最多时 best 为 stall（100 以内免税，摆摊到手 100，寄售 92，货郎 50）', () => {
    expect(sellChannelBest('tiejian', 100)).toEqual({ stall: 100, consign: 92, npc: 50, best: 'stall' })
  })

  it('单价很低时货郎反而最多（摆 40：摆摊 40、寄售 37，货郎收购 50）', () => {
    expect(sellChannelBest('tiejian', 40)).toEqual({ stall: 40, consign: 37, npc: 50, best: 'npc' })
  })

  it('大额成交摆摊要交 5% 税，寄售手续费 8%，摆摊仍比寄售多', () => {
    // 1000 摆摊：税 (1000-100)/20 = 45，到手 955；寄售 1000 - 80 = 920
    expect(sellChannelBest('tiejian', 1000)).toEqual({ stall: 955, consign: 920, npc: 50, best: 'stall' })
  })

  it('货郎不收的物品 npc 为 null，只在摆摊与寄售之间比', () => {
    expect(sellChannelBest('nope_not_stocked', 1000)).toEqual({
      stall: 955, consign: 920, npc: null, best: 'stall',
    })
  })

  it('原型链键不算货郎收购价，npc 为 null', () => {
    expect(sellChannelBest('constructor', 12)?.npc).toBeNull()
  })

  it('摆摊与寄售持平时按 stall、consign、npc 的顺序取第一个（12 以内两者都是原价）', () => {
    expect(sellChannelBest('nope_not_stocked', 12)?.best).toBe('stall')
  })

  it('单价非正整数返回 null', () => {
    expect(sellChannelBest('tiejian', 0)).toBeNull()
    expect(sellChannelBest('tiejian', -3)).toBeNull()
    expect(sellChannelBest('tiejian', 2.5)).toBeNull()
  })
})
