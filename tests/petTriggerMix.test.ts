import { describe, it, expect } from 'vitest'
import { petTriggerMix } from '../shared/petTriggerMix'

describe('petTriggerMix 已解锁技能的触发时机分布', () => {
  it('lingdie 三阶：攻击时两招、受击时一招、无定时招', () => {
    expect(petTriggerMix('lingdie', 3)).toEqual({
      attack: 2, periodic: 0, hurt: 1, text: '攻击时 2 · 定时 0 · 受击时 1',
    })
  })

  it('kun 二阶：攻击时零招，定时一招', () => {
    expect(petTriggerMix('kun', 2)).toEqual({
      attack: 1, periodic: 1, hurt: 0, text: '攻击时 1 · 定时 1 · 受击时 0',
    })
  })

  it('未解锁或未知 id 三类都为 0', () => {
    expect(petTriggerMix('kun', 0)).toEqual({
      attack: 0, periodic: 0, hurt: 0, text: '攻击时 0 · 定时 0 · 受击时 0',
    })
    expect(petTriggerMix('nope', 3)?.attack).toBe(0)
  })
})
