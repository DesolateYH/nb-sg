import { describe, it, expect } from 'vitest'
import { pickupNoticeText } from '../shared/items'

describe('pickupNoticeText', () => {
  it('装备与秘籍捡到时报名，玩家才知道地上那一闪是什么', () => {
    expect(pickupNoticeText('tiejian')).toContain('铁剑')
    expect(pickupNoticeText('chitiezhongjian')).toContain('赤铁重剑')
    expect(pickupNoticeText('mj_zhenyuanruti')).toContain('真元入体秘籍')
    expect(pickupNoticeText('huichengfu')).toContain('回城符')
  })

  it('天天见的钱、药、材料不刷字，免得精英一次掉六件刷一屏', () => {
    expect(pickupNoticeText('wuzhu')).toBe('')
    expect(pickupNoticeText('jinchuangyao')).toBe('')
    expect(pickupNoticeText('dongwupi')).toBe('')
  })

  it('坏 id 与原型链键返回空串，不抛错', () => {
    expect(pickupNoticeText('nope' as never)).toBe('')
    expect(pickupNoticeText('toString' as never)).toBe('')
  })
})
