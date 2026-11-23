import { describe, expect, it } from 'vitest'
import { lockSwitchAllowed, shouldSwitchLock } from '../client/ui/lockSwitch'

describe('lockSwitch 锁定切换迟滞', () => {
  it('没有候选目标或候选就是当前目标时不切换', () => {
    expect(shouldSwitchLock('m1', null, 400, 100, 60)).toBe(false)
    expect(shouldSwitchLock('m1', 'm1', 400, 100, 60)).toBe(false)
  })

  it('当前没有锁定时锁上候选', () => {
    expect(shouldSwitchLock(null, 'm1', Infinity, 100, 60)).toBe(true)
  })

  it('候选明显更近时切换', () => {
    expect(shouldSwitchLock('m1', 'm2', 400, 150, 60)).toBe(true)
  })

  it('候选只是略近，没超过迟滞余量时不切换', () => {
    expect(shouldSwitchLock('m1', 'm2', 400, 370, 60)).toBe(false)
    expect(shouldSwitchLock('m1', 'm2', 400, 340, 60)).toBe(false)
  })

  it('候选更远时不切换', () => {
    expect(shouldSwitchLock('m1', 'm2', 200, 400, 60)).toBe(false)
  })

  it('迟滞余量为 0 时只要更近就切换；负余量按 0 处理', () => {
    expect(shouldSwitchLock('m1', 'm2', 400, 399, 0)).toBe(true)
    expect(shouldSwitchLock('m1', 'm2', 400, 399, -10)).toBe(true)
  })

  it('坏距离 / 坏余量不切换', () => {
    expect(shouldSwitchLock('m1', 'm2', NaN, 100, 60)).toBe(false)
    expect(shouldSwitchLock('m1', 'm2', 400, Infinity, 60)).toBe(false)
    expect(shouldSwitchLock('m1', 'm2', 400, 100, NaN)).toBe(false)
  })

  it('切换冷却：从没切过可切，间隔没到不能切，到了可切', () => {
    expect(lockSwitchAllowed(1000, null, 120)).toBe(true)
    expect(lockSwitchAllowed(1050, 1000, 120)).toBe(false)
    expect(lockSwitchAllowed(1120, 1000, 120)).toBe(true)
  })

  it('坏时钟与坏冷却一律不允许切换，时钟回拨也不允许', () => {
    expect(lockSwitchAllowed(NaN, 1000, 120)).toBe(false)
    expect(lockSwitchAllowed(1200, 1000, NaN)).toBe(false)
    expect(lockSwitchAllowed(900, 1000, 120)).toBe(false)
  })
})
