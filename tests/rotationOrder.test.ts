import { describe, expect, it } from 'vitest'
import { rotationOrderLines } from '../shared/rotationOrder'

describe('rotationOrder 出招节奏参考', () => {
  it('伤害招式按一轮时长从短到长列出，短的先回到可用状态', () => {
    expect(rotationOrderLines('jianshi', 1)).toEqual([
      '回风拂柳：一轮 6 秒',
      '饮血剑舞：一轮 7 秒',
    ])
  })

  it('蓄气计入一轮时长：炽炎袭的火炎为 6.6 秒', () => {
    expect(rotationOrderLines('yinyangshi', 1)).toEqual([
      '火炎：一轮 6.6 秒',
      '狂炎涌：一轮 10.6 秒',
    ])
  })

  it('未知职业返回空数组，治疗增益不入列', () => {
    expect(rotationOrderLines('nope' as never, 1)).toEqual([])
    expect(rotationOrderLines('xianshushi', 1)).toEqual([])
  })
})
