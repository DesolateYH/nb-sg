import { describe, expect, it } from 'vitest'
import { npcPriceHint } from '../shared/npcPriceHint'

describe('npcPriceHint 玩家市价与货郎买卖价对照', () => {
  // 回血药：货郎售价 60（STOCK），收购价 28（BUYBACK）
  it('市价高于货郎售价：提示直接向货郎买', () => {
    expect(npcPriceHint('huichengfu', 70)).toBe('玩家市价 70 高于货郎售价 60，直接向货郎买更省')
  })

  it('市价低于货郎收购价：提示卖给货郎', () => {
    expect(npcPriceHint('huichengfu', 20)).toBe('玩家市价 20 低于货郎收购价 28，卖给货郎更划算')
  })

  it('市价落在买卖价之间：不提示；恰好等于两端价也不提示', () => {
    expect(npcPriceHint('huichengfu', 40)).toBe('')
    expect(npcPriceHint('huichengfu', 60)).toBe('')
    expect(npcPriceHint('huichengfu', 28)).toBe('')
  })

  it('只有收购价、货郎不卖的物品：只可能提示卖给货郎', () => {
    // 竹笋只在 BUYBACK 里，STOCK 里没有
    expect(npcPriceHint('zhusun', 100)).toBe('')
    expect(npcPriceHint('zhusun', 5)).toBe('玩家市价 5 低于货郎收购价 10，卖给货郎更划算')
  })

  it('物品不认识、原型链键、市价非法都返回空串', () => {
    expect(npcPriceHint('constructor', 5)).toBe('')
    expect(npcPriceHint('wuzhu', 5)).toBe('')
    expect(npcPriceHint('huichengfu', NaN)).toBe('')
    expect(npcPriceHint('huichengfu', 2.5)).toBe('')
    expect(npcPriceHint('huichengfu', -3)).toBe('')
  })
})
