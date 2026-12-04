import { describe, expect, it } from 'vitest'
import { WAYSTATIONS, type Waystation } from '../shared/waystation'
import { ringAt } from '../shared/map'
import { CLASSES } from '../shared/classes'
import type { ClassId } from '../shared/types'
import {
  bearingLabel, caravanBandSpan, caravanEscortReward, caravanFleet, caravanRouteAt,
  caravanSchedule, feeBandLabel, feeCompareText, guideToUnvisited, mountAppearance,
  mountSpeedMul, mountTrailPoints, nearestStationWithDist, pathLength, rideHintText,
  routeFee, signpostText, stationDistance, travelAdvice, travelEdges, visitedProgress,
  walkSeconds, type TravelEdge,
} from '../shared/travel'

const [w0, w1, w2] = WAYSTATIONS
const ALL = WAYSTATIONS.map((w) => w.id)
const far = WAYSTATIONS.find((w) => w.fee > 0)!
const edgeOf = (a: Waystation, b: Waystation, dist = 0): TravelEdge => ({ a: a.id, b: b.id, dist })
const shade = (c: number, shift: number, k: number): number =>
  Math.min(255, Math.max(0, Math.round(((c >> shift) & 0xff) * k)))

describe('交通层变异硬化（travel）', () => {
  it('费用分档：0 免费、(0,60) 溪谷、60 起古迹，非有限与负数免费', () => {
    expect(feeBandLabel(0)).toBe('免费')
    expect(feeBandLabel(-5)).toBe('免费')
    expect(feeBandLabel(Number.NaN)).toBe('免费')
    expect(feeBandLabel(Number.POSITIVE_INFINITY)).toBe('免费')
    expect(feeBandLabel(0.5)).toBe('溪谷')
    expect(feeBandLabel(59.9)).toBe('溪谷')
    expect(feeBandLabel(60)).toBe('古迹')
  })

  it('直线距离：3-4-5 三角形为 5；缺站或非有限坐标返回 0', () => {
    const p = { ...w0, x: 0, y: 0 }
    const q = { ...w0, x: 3, y: 4 }
    expect(stationDistance(p, q)).toBe(5)
    expect(stationDistance(null as unknown as Waystation, q)).toBe(0)
    expect(stationDistance({ ...w0, x: Number.POSITIVE_INFINITY }, q)).toBe(0)
  })

  it('路程按段累加；未知 id 跳过但不打断前后相连', () => {
    expect(pathLength([w0.id, w1.id, w2.id]))
      .toBeCloseTo(stationDistance(w0, w1) + stationDistance(w1, w2))
    expect(pathLength([w0.id, 'nope', w1.id])).toBeCloseTo(stationDistance(w0, w1))
    expect(pathLength([w0.id, w0.id])).toBe(0)
    expect(pathLength(null as unknown as string[])).toBe(0)
    expect(pathLength([42 as unknown as string, w0.id])).toBe(0)
  })

  it('八方位：正东/正南/正西/正北与斜向，原地与非有限坐标为空串', () => {
    expect(bearingLabel(0, 0, 1, 0)).toBe('正东')
    expect(bearingLabel(0, 0, 0, 1)).toBe('正南')
    expect(bearingLabel(0, 0, -1, 0)).toBe('正西')
    expect(bearingLabel(0, 0, 0, -1)).toBe('正北')
    expect(bearingLabel(0, 0, 1, 1)).toBe('东南')
    expect(bearingLabel(0, 0, 1, -1)).toBe('东北')
    // 26.6° 离 45°（东南）比离 0°（正东）近：四舍五入而不是下取整
    expect(bearingLabel(0, 0, 1, 0.5)).toBe('东南')
    expect(bearingLabel(0, 0, 0, 0)).toBe('')
    expect(bearingLabel(Number.NaN, 0, 1, 0)).toBe('')
    expect(bearingLabel(0, 0, Number.POSITIVE_INFINITY, 0)).toBe('')
  })

  it('商队位置夹在 0..1：超出端点时停在端点，非有限时停在 a 端', () => {
    const e = edgeOf(w0, w1)
    expect(caravanRouteAt(e, 1)).toEqual({ x: w1.x, y: w1.y })
    expect(caravanRouteAt(e, 2)).toEqual({ x: w1.x, y: w1.y })
    expect(caravanRouteAt(e, -1)).toEqual({ x: w0.x, y: w0.y })
    expect(caravanRouteAt(e, Number.NaN)).toEqual({ x: w0.x, y: w0.y })
    expect(caravanRouteAt(e, 0.5)!.x).toBeCloseTo((w0.x + w1.x) / 2)
    expect(caravanRouteAt(null, 0.5)).toBeNull()
    expect(caravanRouteAt({ a: 'nope' as TravelEdge['a'], b: w1.id, dist: 0 }, 0.5)).toBeNull()
  })

  it('坐骑身体色取职业主色；鞍鞯压暗、鬃毛提亮且逐通道夹到 255', () => {
    const cls = 'huanling' as ClassId
    const body = CLASSES[cls].tint
    const ap = mountAppearance(cls)!
    expect(ap.body).toBe(body)
    expect(ap.label).toBe(`${CLASSES[cls].name}的坐骑`)
    for (const s of [16, 8, 0]) {
      expect((ap.saddle >> s) & 0xff).toBe(shade(body, s, 0.6))
      expect((ap.mane >> s) & 0xff).toBe(shade(body, s, 1.25))
    }
    const youxia = mountAppearance('youxia')!
    expect((youxia.mane >> 0) & 0xff).toBe(shade(CLASSES.youxia.tint, 0, 1.25))
  })

  it('坐骑外观只认自有职业键，原型链键与非字符串返回 null', () => {
    expect(mountAppearance('__proto__')).toBeNull()
    expect(mountAppearance('nope')).toBeNull()
    expect(mountAppearance(7 as unknown as string)).toBeNull()
  })

  it('移速乘数与提示文案：1.35，只有严格 true 才是骑着', () => {
    expect(mountSpeedMul()).toBe(1.35)
    expect(rideHintText(true)).toBe('下马（恢复常速）')
    expect(rideHintText(false)).toBe('骑乘（移速 +35%）')
    expect(rideHintText('yes' as unknown as boolean)).toBe('骑乘（移速 +35%）')
  })

  it('徒步秒数 = 距离 / 速度；距离或速度非正、非有限一律 0', () => {
    expect(walkSeconds(9600, 220)).toBeCloseTo(9600 / 220)
    expect(walkSeconds(0, 220)).toBe(0)
    expect(walkSeconds(-1, 220)).toBe(0)
    expect(walkSeconds(100, 0)).toBe(0)
    expect(walkSeconds(100, -5)).toBe(0)
    expect(walkSeconds(Number.POSITIVE_INFINITY, 220)).toBe(0)
  })

  it('拖尾点沿朝向反方向等距 10 取整数个，非法数量与非有限输入退化', () => {
    const pts = mountTrailPoints(0, 0, 0, 3)
    expect(pts).toHaveLength(3)
    expect(pts[1].x).toBeCloseTo(-10)
    expect(pts[2].x).toBeCloseTo(-20)
    expect(mountTrailPoints(0, 0, 0, 2.9)).toHaveLength(2)
    expect(mountTrailPoints(0, 0, 0, -1)).toHaveLength(0)
    expect(mountTrailPoints(0, 0, 0, Number.NaN)).toHaveLength(0)
    const safe = mountTrailPoints(Number.NaN, Number.NaN, Number.NaN, 1)
    expect(safe[0].x).toBeCloseTo(0)
    expect(safe[0].y).toBeCloseTo(0)
  })

  it('押送报酬 = round(距离 / 5)，封顶 9999；无效边为 0', () => {
    expect(caravanEscortReward(edgeOf(w0, w1, 50))).toBe(10)
    expect(caravanEscortReward(edgeOf(w0, w1, 53))).toBe(11)
    expect(caravanEscortReward(edgeOf(w0, w1, 1e9))).toBe(9999)
    expect(caravanEscortReward(edgeOf(w0, w1, 0))).toBe(0)
    expect(caravanEscortReward(edgeOf(w0, w1, Number.NaN))).toBe(0)
    expect(caravanEscortReward({ a: 'nope' as TravelEdge['a'], b: w1.id, dist: 50 })).toBe(0)
    expect(caravanEscortReward(null)).toBe(0)
  })

  it('沿途车费求和，未知 id 跳过，非数组为 0', () => {
    expect(routeFee([w0.id, w1.id])).toBe(w0.fee + w1.fee)
    expect(routeFee(['nope', w1.id])).toBe(w1.fee)
    expect(routeFee(null as unknown as string[])).toBe(0)
  })

  it('踏勘进度按去重后的已知驿站计数，未知与原型链键不计', () => {
    const p = visitedProgress([w0.id, w0.id, 'nope', '__proto__', 7 as unknown as string])
    expect(p.got).toBe(1)
    expect(p.all).toBe(WAYSTATIONS.length)
    expect(p.text).toBe(`1 / ${WAYSTATIONS.length}`)
    expect(visitedProgress(ALL).ratio).toBe(1)
    expect(visitedProgress([]).ratio).toBe(0)
  })

  it('路标：非有限坐标、未知 id 为空串；站在脚下写「就在脚下」；距离四舍五入', () => {
    expect(signpostText(w1.id, Number.NaN, 0)).toBe('')
    expect(signpostText('nope', 0, 0)).toBe('')
    expect(signpostText(w1.id, w1.x, w1.y)).toBe(`${w1.name}　就在脚下`)
    expect(signpostText(w1.id, w1.x + 3.6, w1.y)).toBe(`${w1.name}　正西 4　${feeBandLabel(w1.fee)}`)
  })

  it('跨带：返回 a、b 两端各自的地带（按边的顺序）', () => {
    expect(caravanBandSpan(edgeOf(w0, w1))).toEqual([ringAt(w0.x, w0.y), ringAt(w1.x, w1.y)])
    expect(caravanBandSpan(null)).toBeNull()
    expect(caravanBandSpan({ a: 'nope' as TravelEdge['a'], b: w1.id, dist: 0 })).toBeNull()
  })

  it('下一座未踏勘驿站：全踏勘后为 null；站在目标上方位为空串、距离 0', () => {
    expect(guideToUnvisited(0, 0, ALL)).toBeNull()
    const g = guideToUnvisited(w1.x, w1.y, ALL.filter((id) => id !== w1.id))!
    expect(g.id).toBe(w1.id)
    expect(g.distance).toBe(0)
    expect(g.bearing).toBe('')
  })

  it('商队位置随 tick 有限且不被非有限 tick 污染；第一队从 a 端出发、正向行驶', () => {
    const fleet = caravanFleet(0)
    expect(fleet).toHaveLength(travelEdges().length)
    const e0 = travelEdges()[0]
    const a0 = WAYSTATIONS.find((w) => w.id === e0.a)!
    expect(fleet[0].x).toBeCloseTo(a0.x)
    expect(fleet[0].dir).toBe(1)
    expect(caravanFleet(Number.NaN)).toEqual(fleet)
    expect(fleet.every((c) => Number.isFinite(c.x) && Number.isFinite(c.y))).toBe(true)
  })

  it('班次表：每队往返 2 秒，相位按边序号错开 0.37 秒', () => {
    const sched = caravanSchedule()
    expect(sched).toHaveLength(travelEdges().length)
    expect(sched[0].period).toBe(2)
    expect(sched[1].depart).toBeCloseTo(0.37)
  })

  it('最近驿站：站在驿站上即选中它，距离 0；非有限坐标为 null', () => {
    const n = nearestStationWithDist(w2.x, w2.y)!
    expect(n.id).toBe(w2.id)
    expect(n.distance).toBe(0)
    expect(nearestStationWithDist(Number.NaN, 0)).toBeNull()
    expect(nearestStationWithDist(Number.POSITIVE_INFINITY, 0)).toBeNull()
  })

  it('去往驿站的建议：要踏勘过且钱够才能传送；钱不足时差额非负', () => {
    const base = { dest: far.id, dist: 220, speed: 220 }
    const ok = travelAdvice({ ...base, visited: [far.id], wuzhu: far.fee })!
    expect(ok.fee).toBe(far.fee)
    expect(ok.walkSeconds).toBeCloseTo(1)
    expect(ok.canTeleport).toBe(true)
    expect(ok.wuzhuShort).toBe(0)
    expect(travelAdvice({ ...base, visited: [], wuzhu: far.fee })!.canTeleport).toBe(false)
    const short = travelAdvice({ ...base, visited: [far.id], wuzhu: far.fee - 1 })!
    expect(short.canTeleport).toBe(false)
    expect(short.wuzhuShort).toBe(1)
    expect(travelAdvice({ ...base, visited: [far.id], wuzhu: far.fee + 100 })!.wuzhuShort).toBe(0)
    expect(travelAdvice({ ...base, visited: [far.id], wuzhu: -5 })!.wuzhuShort).toBe(far.fee)
    expect(travelAdvice({ ...base, visited: [far.id], wuzhu: Number.NaN })!.wuzhuShort).toBe(far.fee)
    expect(travelAdvice({ ...base, visited: [7 as unknown as string], wuzhu: far.fee })!.canTeleport).toBe(false)
    expect(travelAdvice({ ...base, dest: 'nope', visited: [], wuzhu: 0 })).toBeNull()
    expect(travelAdvice(null as unknown as Parameters<typeof travelAdvice>[0])).toBeNull()
  })

  it('两站车费对比：同一站或认不出的 id 返回空串', () => {
    expect(feeCompareText(w0.id, w0.id)).toBe('')
    expect(feeCompareText('nope', w0.id)).toBe('')
    expect(feeCompareText(w0.id, w1.id)).not.toBe('')
  })

  it('路网是 n−1 条边的生成树，每条边长度为正', () => {
    const edges = travelEdges()
    expect(edges).toHaveLength(WAYSTATIONS.length - 1)
    expect(edges.every((e) => e.dist > 0)).toBe(true)
  })
})
