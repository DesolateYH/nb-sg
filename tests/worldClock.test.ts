import { describe, it, expect } from 'vitest'
import { DAY_LENGTH_S, TICK_RATE } from '../shared/constants'
import {
  DAY_TICKS,
  CLOCK_PHASES,
  provinceHourOffset,
  phaseAtTick,
  localClockOf,
  clockPhaseAt,
} from '../shared/world/worldClock'

describe('worldClock R1 域时差与晨昏地基', () => {
  it('一天 9600 tick，四相起止 tick 是整点且按序覆盖', () => {
    expect(DAY_TICKS).toBe(DAY_LENGTH_S * TICK_RATE)
    expect(CLOCK_PHASES.map((p) => p.startTick)).toEqual([1920, 2880, 6720, 7680])
    expect(CLOCK_PHASES[0].id).toBe('dawn')
    expect(CLOCK_PHASES[3].id).toBe('night')
  })

  it('provinceHourOffset 九域各有偏移，未知 id/原型键归零', () => {
    expect(provinceHourOffset('donglai')).toBe(-2)
    expect(provinceHourOffset('zhongzhou')).toBe(0)
    expect(provinceHourOffset('beimo')).toBe(2)
    expect(provinceHourOffset('constructor')).toBe(0)
    expect(provinceHourOffset('nope')).toBe(0)
    expect(provinceHourOffset(123 as unknown as string)).toBe(0)
  })

  it('localClockOf 按域偏移换本地钟点，本地小时落在 0..24', () => {
    const east = localClockOf(0, 'donglai')
    expect(east.offsetTicks).toBeLessThan(0)
    expect(east.inDay).toBeGreaterThanOrEqual(0)
    expect(east.inDay).toBeLessThan(DAY_TICKS)
    expect(east.localHour).toBeGreaterThanOrEqual(0)
    expect(east.localHour).toBeLessThan(24)
    const center = localClockOf(DAY_TICKS + 100, 'zhongzhou')
    expect(center.offsetTicks).toBe(0)
    expect(center.inDay).toBe(100)
    expect(center.day).toBe(1)
  })

  it('phaseAtTick 按界点分段，末段绕回首段', () => {
    expect(phaseAtTick(0).id).toBe('night')
    expect(phaseAtTick(1919).id).toBe('night')
    expect(phaseAtTick(1920).id).toBe('dawn')
    expect(phaseAtTick(2880).id).toBe('day')
    expect(phaseAtTick(6720).id).toBe('dusk')
    expect(phaseAtTick(7680).id).toBe('night')
    expect(phaseAtTick(DAY_TICKS - 1).id).toBe('night')
  })

  it('clockPhaseAt 从 tick + 域派生相位，同输入同结果', () => {
    const a = clockPhaseAt(12345, 'beimo')
    expect(a).toEqual(clockPhaseAt(12345, 'beimo'))
    expect(a.phase.name.length).toBeGreaterThan(0)
    expect(a.inDay).toBeGreaterThanOrEqual(0)
    expect(a.inDay).toBeLessThan(DAY_TICKS)
  })
})
