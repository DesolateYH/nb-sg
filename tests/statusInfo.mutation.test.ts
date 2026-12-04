import { describe, expect, it } from 'vitest'
import { statusRows } from '../client/ui/statusInfo'
import type { StatusNet } from '../shared/protocol'

/** 变异硬化：每种效果类型的说明文字逐字钉住；非有限强度退化为 0 而不是印 NaN。 */
const st = (id: string, remain: number, mag: number, stacks = 1): StatusNet => (
  { id: id as StatusNet['id'], remain, mag, stacks, acc: 0 } as StatusNet
)
const descOf = (id: string, mag: number, stacks = 1): string =>
  statusRows([st(id, 2, mag, stacks)])[0]!.desc

describe('statusRows 效果说明变异硬化', () => {
  it('移速类写「移速 ×」，不能被改成加号', () => {
    expect(descOf('jiansu', 0.6)).toBe('移速 ×0.6')
    expect(descOf('jiying', 1.3)).toBe('移速 ×1.3')
  })

  it('非有限强度退化为 0，不印 NaN', () => {
    expect(descOf('jiansu', NaN)).toBe('移速 ×0')
    expect(descOf('zhongdu', Infinity)).not.toContain('Infinity')
  })

  it('持续伤害与回复写明间隔秒数与正负号', () => {
    expect(descOf('zhongdu', 5)).toBe('每 3 秒 −5')
    expect(descOf('zaisheng', 4)).toBe('每 3 秒 +4')
  })

  it('命中、回避、防御的加减点数说明', () => {
    expect(descOf('zhanli', 2)).toBe('命中 2 点')
    expect(descOf('poxie', 3)).toBe('命中 +3 点')
    expect(descOf('qingling', 4)).toBe('回避 +4 点')
    expect(descOf('pojia', 6)).toBe('防御 −6 点')
  })

  it('比例类按百分号写出，四舍五入到整数', () => {
    expect(descOf('fanshang', 0.3)).toBe('反弹所受伤害 30%')
    expect(descOf('kangxing', 0.2)).toBe('异常时长 −20%')
  })

  it('倍率类写出倍数与层数', () => {
    expect(descOf('xiandun', 0.5)).toBe('受伤 ×0.5')
    expect(descOf('zhiliao', 1.5, 2)).toBe('受治疗 ×1.5（2 层）')
    expect(descOf('linyun', 1.2, 2)).toBe('造成伤害 ×1.2（2 层）')
  })

  it('控制类写固定说明', () => {
    expect(descOf('hunmi', 0)).toBe('无法行动')
    expect(descOf('mianyi', 0)).toBe('免疫控制与减速')
    expect(descOf('chaofeng', 0)).toBe('敌人强制锁定自己')
  })
})
