import { describe, it, expect } from 'vitest'
import { DAY_LENGTH_S, TICK_RATE } from '../shared/constants'
import {
  DAY_TICKS,
  CLOCK_PHASES,
  provinceHourOffset,
  phaseAtTick,
  localClockOf,
  clockPhaseAt,
  phaseSpanOf,
  phaseProgressInDay,
  clockAtPosition,
  clockAtOldMap,
  clockAtWaystation,
  calendarOf,
  formatClockHour,
  clockLegendRows,
  clockStatusText,
  globalTickOfLocal,
  dawnDuskTable,
  worldClockAudit,
} from '../shared/world/worldClock'
import { WORLD_CENTER } from '../shared/world/provinces'
import { WAYSTATIONS } from '../shared/waystation'
import { seasonAt } from '../shared/world/season'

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

describe('worldClock R2 边界/极值/守门', () => {
  it('phaseSpanOf 四相跨度连续覆盖一天，夜相跨 0 点', () => {
    expect(phaseSpanOf('dawn')).toEqual({
      id: 'dawn', startTick: 1920, endTick: 2880, spanTicks: 960, wraps: false,
    })
    expect(phaseSpanOf('day').spanTicks).toBe(3840)
    expect(phaseSpanOf('dusk').spanTicks).toBe(960)
    const night = phaseSpanOf('night')
    expect(night.wraps).toBe(true)
    expect(night.startTick).toBe(7680)
    expect(night.endTick).toBe(1920)
    expect(night.spanTicks).toBe(1920 + (DAY_TICKS - 7680))
    expect(phaseSpanOf('bogus').spanTicks).toBe(0)
  })

  it('phaseProgressInDay 相位内进度与剩余秒数：界点归零、夜相跨 0 点连续', () => {
    expect(phaseProgressInDay(1920).progress).toBe(0)
    expect(phaseProgressInDay(2879).progress).toBeCloseTo(959 / 960, 6)
    const midnight = phaseProgressInDay(0)
    expect(midnight.phase.id).toBe('night')
    expect(midnight.progress).toBeCloseTo(0.5, 6)
    expect(midnight.remainS).toBeCloseTo(96, 6)
    // 无效输入按 0 点处理，午夜恰在夜相正中（与 phaseAtTick 的守门口径一致）
    expect(phaseProgressInDay(NaN).progress).toBeCloseTo(0.5, 6)
    expect(phaseProgressInDay(Infinity).progress).toBeCloseTo(0.5, 6)
  })

  it('localClockOf 拒绝非有限/负数/小数/超大 tick，不传播 NaN', () => {
    const zero = { inDay: 0, day: 0, offsetTicks: 0, localHour: 0, valid: false }
    for (const bad of [NaN, Infinity, -Infinity, -1, 1.5, Number.MAX_SAFE_INTEGER]) {
      expect(localClockOf(bad as number, 'beimo')).toEqual(zero)
    }
    for (const bad of ['10', null, undefined, {}]) {
      expect(localClockOf(bad as unknown as number, 'beimo')).toEqual(zero)
    }
  })

  it('clockPhaseAt 坏输入退化成夜相零点', () => {
    const c = clockPhaseAt(NaN, 'donglai')
    expect(c.valid).toBe(false)
    expect(c.phase.id).toBe('night')
    expect(c.inDay).toBe(0)
  })

  it('跨日边界：DAY_TICKS-1 与 DAY_TICKS 的日序递增、本地钟点连续', () => {
    const a = localClockOf(DAY_TICKS - 1, 'zhongzhou')
    const b = localClockOf(DAY_TICKS, 'zhongzhou')
    expect(b.day).toBe(a.day + 1)
    expect(b.inDay).toBe(0)
  })
})

describe('worldClock R3 与既有数据集成', () => {
  it('clockAtPosition 全域坐标落域，坏/域外坐标退中州并标记无效', () => {
    const c = clockAtPosition(WORLD_CENTER.x, WORLD_CENTER.y, DAY_TICKS)
    expect(c.provinceId).toBe('zhongzhou')
    expect(c.inDay).toBe(0)
    const north = clockAtPosition(100, 100, DAY_TICKS)
    expect(north.provinceId).toBe('beimo')
    expect(north.offsetTicks).toBe(800)
    const bad = clockAtPosition(NaN, 0, 0)
    expect(bad.positionValid).toBe(false)
    expect(bad.provinceId).toBeNull()
    expect(clockAtPosition(1e9, 0, 0).positionValid).toBe(false)
  })

  it('clockAtOldMap 把旧图坐标当中州局部坐标，中心村落在中州', () => {
    const c = clockAtOldMap(4800, 4800, 0)
    expect(c.provinceId).toBe('zhongzhou')
    expect(c.offsetTicks).toBe(0)
    expect(c.positionValid).toBe(true)
    expect(clockAtOldMap(NaN, 4800, 0).positionValid).toBe(false)
  })

  it('clockAtWaystation 九站都读得出站名与钟点，坏 id 退中州且不冒充站名', () => {
    for (const w of WAYSTATIONS) {
      const c = clockAtWaystation(w.id, 1234)
      expect(c.stationName).toBe(w.name)
      expect(c.provinceId).toBe('zhongzhou')
      expect(c.valid).toBe(true)
    }
    const bad = clockAtWaystation('bogus', 1234)
    expect(bad.stationName).toBe('')
    expect(bad.valid).toBe(true)
    expect(bad.positionValid).toBe(false)
  })

  it('calendarOf 把日序/季节/晨昏拼成一条历法读数', () => {
    const cal = calendarOf(0)
    expect(cal.day).toBe(0)
    expect(cal.season.id).toBe(seasonAt(0).id)
    expect(cal.phase.id).toBe('night')
    expect(cal.text).toContain('夜')
    expect(cal.text).toContain(cal.season.name)
    const later = calendarOf(DAY_TICKS * 2 + 100)
    expect(later.day).toBe(2)
  })
})

describe('worldClock R4 派生/呈现', () => {
  it('formatClockHour 零点补齐、小数钟点换算、坏值归零', () => {
    expect(formatClockHour(0)).toBe('00:00')
    expect(formatClockHour(4.8)).toBe('04:48')
    expect(formatClockHour(16.8)).toBe('16:48')
    expect(formatClockHour(23.999)).toBe('23:59')
    expect(formatClockHour(NaN)).toBe('00:00')
    expect(formatClockHour(Infinity)).toBe('00:00')
  })

  it('clockLegendRows 四行含界点/钟点区间/色号/文案，与 CLOCK_PHASES 对齐', () => {
    const rows = clockLegendRows()
    expect(rows).toHaveLength(4)
    expect(rows.map((r) => r.id)).toEqual(['dawn', 'day', 'dusk', 'night'])
    expect(rows[0].hours).toBe('04:48–07:12')
    expect(rows[3].wraps).toBe(true)
    for (const r of rows) {
      expect(r.color).toBeGreaterThan(0)
      expect(r.flavor.length).toBeGreaterThan(0)
    }
  })

  it('clockStatusText 含域名/相位/钟点/剩余秒，未知域退中州', () => {
    const s = clockStatusText(DAY_TICKS, 'beimo')
    expect(s).toContain('北漠')
    expect(s).toContain('夜')
    expect(s).toContain('02:00')
    expect(s).toContain('本段余')
    expect(clockStatusText(0, 'bogus')).toContain('中州')
  })

  it('globalTickOfLocal 反解时差再折回一天，dawnDuskTable 九域各有界点', () => {
    const g = globalTickOfLocal('donglai', 1920)
    expect(localClockOf(g, 'donglai').inDay).toBe(1920)
    const table = dawnDuskTable()
    expect(table).toHaveLength(9)
    const byId = Object.fromEntries(table.map((r) => [r.id, r]))
    expect(byId['zhongzhou'].dawnTick).toBe(1920)
    expect(byId['beimo'].dawnTick).not.toBe(1920)
    for (const r of table) {
      expect(localClockOf(r.dawnTick, r.id).inDay).toBe(1920)
      expect(localClockOf(r.duskTick, r.id).inDay).toBe(6720)
      expect(r.dawnClock).toBe('04:48')
    }
  })
})

describe('worldClock R5 不变量审计', () => {
  it('默认确定性抽查通过全部时钟不变量', () => {
    const a = worldClockAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.samples).toBeGreaterThan(0)
  })

  it('samples 参数守门：0 / 负数 / 非整数 / 超大数 / 非数字', () => {
    expect(worldClockAudit(0).samples).toBe(0)
    expect(worldClockAudit(-3).samples).toBe(0)
    expect(worldClockAudit(2.5).samples).toBe(0)
    expect(worldClockAudit(1e9).samples).toBe(1000)
    expect(worldClockAudit('10' as unknown as number).samples).toBe(0)
    expect(worldClockAudit(NaN).samples).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(worldClockAudit()).toEqual(worldClockAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = worldClockAudit(40)
    worldClockAudit(200)
    const b = worldClockAudit(40)
    expect(a).toEqual(b)
  })
})
