import { describe, expect, it } from 'vitest'
import { spreadStatusFrom, spreadDoTMagnitude } from '../shared/poisonSpread'
import type { StatusInstance } from '../shared/status'

const st = (id: StatusInstance['id'], mag: number, remain = 9): StatusInstance =>
  ({ id, remain, mag, acc: 0, stacks: 1 })

describe('毒扩散：一条 DoT 跳起时把部分强度传给邻近目标（demo 自创）', () => {
  it('从存活的 DoT 实例生成一份可挂到别人的 applies', () => {
    expect(spreadStatusFrom(st('zhongdu', 10), 'zhongdu', 0.5)).toEqual({
      id: 'zhongdu', duration: 9, mag: 5,
    })
  })

  it('来源不匹配 / 到期 / 脏数据不扩散', () => {
    expect(spreadStatusFrom(st('zhuihun', 10), 'zhongdu', 0.5)).toBeNull()
    expect(spreadStatusFrom(st('zhongdu', 10, 0), 'zhongdu', 0.5)).toBeNull()
    expect(spreadStatusFrom(st('zhongdu', Number.NaN), 'zhongdu', 0.5)).toBeNull()
    expect(spreadStatusFrom(null as unknown as StatusInstance, 'zhongdu', 0.5)).toBeNull()
  })

  it('扩散强度比例夹在 0~1，向下取整', () => {
    expect(spreadDoTMagnitude(10, 0.5)).toBe(5)
    expect(spreadDoTMagnitude(9, 0.5)).toBe(4)
    expect(spreadDoTMagnitude(10, 2)).toBe(10)
    expect(spreadDoTMagnitude(10, -1)).toBe(0)
  })

  it('脏比例不产 NaN', () => {
    expect(spreadStatusFrom(st('zhongdu', 10), 'zhongdu', Number.NaN)).toBeNull()
    expect(spreadDoTMagnitude(Number.NaN, 0.5)).toBe(0)
  })
})
