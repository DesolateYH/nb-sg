import { describe, it, expect } from 'vitest'
import { pickupSfx, tradeSfx, damageSfx } from '../client/audio/mapping'
import { SFX } from '../client/audio/sfx'

describe('事件到音效的映射', () => {
  it('五铢用硬币声，其它掉落用拾取声', () => {
    expect(pickupSfx('wuzhu')).toBe('coin')
    expect(pickupSfx('jinchuangyao')).toBe('pickup')
    expect(pickupSfx('')).toBe('pickup')
  })

  it('买卖公告用硬币声，其它公告用拒绝声', () => {
    expect(tradeSfx('玩家买入了五铢')).toBe('coin')
    expect(tradeSfx('玩家卖出了装备')).toBe('coin')
    expect(tradeSfx('玩家发了一句闲聊')).toBe('deny')
  })

  it('打到自己用受击声，打到别人用打击声', () => {
    expect(damageSfx(true)).toBe('hurt')
    expect(damageSfx(false)).toBe('hit')
  })

  it('坏输入有安全退化值，不会把 undefined 漏进发声端', () => {
    expect(pickupSfx(null as unknown as string)).toBe('pickup')
    expect(tradeSfx(undefined as unknown as string)).toBe('deny')
    expect(pickupSfx(3 as unknown as string)).toBe('pickup')
  })

  it('所有映射结果都是音色表里真实存在的音', () => {
    for (const id of [
      pickupSfx('wuzhu'), pickupSfx('herb'), tradeSfx('买入'), tradeSfx('hi'),
      damageSfx(true), damageSfx(false),
    ]) {
      expect(SFX[id]).toBeDefined()
    }
  })
})
