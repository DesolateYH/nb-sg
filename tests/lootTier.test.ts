import { describe, it, expect } from 'vitest'
import { lootTier, isRareDrop } from '../client/render/dropIcon'
import { ITEMS } from '../shared/items'
import type { ItemId } from '../shared/types'

describe('lootTier', () => {
  it('打造出来的三件是最高一档 —— 只有精英掉，地上必须一眼认出', () => {
    expect(lootTier('chitiezhongjian')).toBe('rare')
    expect(lootTier('canyufuzhang')).toBe('rare')
    expect(lootTier('xuanshihuxin')).toBe('rare')
  })

  it('原本发光的秘籍与回城符是次一档，其余照旧是普通', () => {
    expect(lootTier('mj_bawangfu')).toBe('notable')
    expect(lootTier('huichengfu')).toBe('notable')
    for (const id of ['wuzhu', 'jinchuangyao', 'tiejian', 'dongwupi'] as const) {
      expect(lootTier(id)).toBe('common')
    }
  })

  it('坏 id 与原型链键是普通档，且 isRareDrop 与分档一致、发光的仍是少数', () => {
    expect(lootTier('toString' as never)).toBe('common')
    expect(lootTier('nope' as never)).toBe('common')
    const ids = Object.keys(ITEMS) as ItemId[]
    for (const id of ids) expect(isRareDrop(id)).toBe(lootTier(id) !== 'common')
    expect(ids.filter(isRareDrop).length / ids.length).toBeLessThan(0.6)
  })
})
