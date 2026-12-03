import { describe, expect, it } from 'vitest'
import { applyLabelOf } from '../shared/statusLabel'

describe('statusLabel 异常说明', () => {
  it('持续伤害写出每跳伤害与跳间隔', () => {
    expect(applyLabelOf({ id: 'zhuihun', duration: 9, mag: 20 })).toBe('追魂 9 秒，每 3 秒 20 点伤害')
  })

  it('移速类按乘数写出减速与加速的百分比', () => {
    expect(applyLabelOf({ id: 'fuzu', duration: 3, mag: 0.5 })).toBe('缚足 3 秒，移速 −50%')
    expect(applyLabelOf({ id: 'jiying', duration: 15, mag: 1.15 })).toBe('疾影 15 秒，移速 +15%')
  })

  it('受伤类按乘数写出增减伤百分比，玄盾即受伤 −10%', () => {
    expect(applyLabelOf({ id: 'xiandun', duration: 15, mag: 0.9 })).toBe('玄盾 15 秒，受伤 −10%')
    expect(applyLabelOf({ id: 'yishang', duration: 9, mag: 1.2 })).toBe('易伤 9 秒，受伤 +20%')
  })

  it('其余状态只写名字与时长，未知 id 返回空串', () => {
    expect(applyLabelOf({ id: 'xuanyun', duration: 2 })).toBe('眩晕 2 秒')
    expect(applyLabelOf({ id: 'toString', duration: 2 } as never)).toBe('')
  })
})
