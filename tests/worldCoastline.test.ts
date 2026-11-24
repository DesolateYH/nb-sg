/**
 * 海岸线子系统（shared/world/coastline.ts）的行为测试。
 *
 * 纯数据模块：曲线采样、港口锚点、渡轮航线都不进协议、不进存档。
 * 这里钉的是「同一 t 永远采到同一点」「表里的引用都指向真港口」这类契约，
 * 防止后来接线的人改了采样公式却没人发现港口漂离海岸。
 */
import { describe, it, expect } from 'vitest'
import {
  COAST_DOMAIN, coastPointAt, coastPolyline,
  PORTS, FERRY_ROUTES, ferryRoutesFrom, ferryBetween,
  nearestCoastPoint, distanceToCoast, portsNear, portOf,
  nearestPortTo, portForTown, ferriesForTown,
  TIDE_CYCLE_MS, tideAt, isFerryNavigable, portSign, ferryTicketText, coastLegend,
  auditCoastlineFinite,
} from '../shared/world/coastline'
import { TOWNS } from '../shared/world/towns'

describe('coastline —— 核心采样', () => {
  it('同一参数采到同一点，且坐标落在全域边界内', () => {
    for (const t of [0, 0.1, 0.25, 0.5, 0.75, 1]) {
      const p = coastPointAt(t)
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(COAST_DOMAIN.width)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeLessThanOrEqual(COAST_DOMAIN.height)
      expect(coastPointAt(t)).toEqual(p)
    }
  })

  it('折线采样首尾对应 t=0 / t=1，点数由入参决定', () => {
    const line = coastPolyline(16)
    expect(line).toHaveLength(17)
    expect(line[0]).toEqual(coastPointAt(0))
    expect(line[16]).toEqual(coastPointAt(1))
  })
})

describe('coastline —— 港口与渡轮表', () => {
  it('港口坐标有限且互异，航线两端都指向真港口', () => {
    expect(PORTS.length).toBeGreaterThanOrEqual(6)
    const ids = new Set(PORTS.map((p) => p.id))
    expect(ids.size).toBe(PORTS.length)
    for (const p of PORTS) {
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
    }
    expect(FERRY_ROUTES.length).toBeGreaterThanOrEqual(5)
    for (const r of FERRY_ROUTES) {
      expect(ids.has(r.from)).toBe(true)
      expect(ids.has(r.to)).toBe(true)
      expect(r.from).not.toBe(r.to)
      expect(r.distance).toBeGreaterThan(0)
      expect(r.minutes).toBeGreaterThan(0)
      expect(r.fare).toBeGreaterThan(0)
    }
  })

  it('按港口查航线与查两地直达，返回的是表里的同一条记录', () => {
    const r = FERRY_ROUTES[0]
    expect(ferryRoutesFrom(r.from)).toContain(r)
    expect(ferryRoutesFrom(r.to)).toContain(r)
    expect(ferryBetween(r.from, r.to)).toBe(r)
    expect(ferryBetween(r.to, r.from)).toBe(r)
  })
})

describe('coastline —— 边界与坏值守门', () => {
  it('非有限 / 越界 t 都夹回域内，不把 NaN 送进坐标', () => {
    for (const t of [NaN, Infinity, -Infinity, -0.01, 1.01]) {
      const p = coastPointAt(t)
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
      expect(p.t).toBeGreaterThanOrEqual(0)
      expect(p.t).toBeLessThanOrEqual(1)
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(COAST_DOMAIN.width)
    }
  })

  it('折线采样步数被夹到安全上限，坏步数回退默认', () => {
    expect(coastPolyline(100000).length).toBeLessThanOrEqual(4097)
    const bad = coastPolyline(NaN)
    expect(bad).toHaveLength(17)
    expect(bad.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
  })

  it('岸上一点到海岸的距离接近零，坏坐标返回无穷而不是 NaN', () => {
    const onCoast = coastPointAt(0.37)
    expect(distanceToCoast(onCoast.x, onCoast.y)).toBeLessThan(20)
    const near = nearestCoastPoint(onCoast.x, onCoast.y)
    expect(Number.isFinite(near.t)).toBe(true)
    expect(Number.isFinite(near.x)).toBe(true)
    expect(Number.isFinite(near.y)).toBe(true)
    expect(distanceToCoast(NaN, 0)).toBe(Infinity)
    expect(distanceToCoast(0, Infinity)).toBe(Infinity)
    expect(Number.isFinite(nearestCoastPoint(NaN, NaN).x)).toBe(true)
  })

  it('按半径查港口：坏输入返回空，合法半径只回收录在圈内', () => {
    const p = PORTS[0]
    expect(portsNear(p.x, p.y, 1)).toEqual([p])
    expect(portsNear(0, 0, 0)).toEqual([])
    expect(portsNear(NaN, NaN, 100)).toEqual([])
    expect(portsNear(p.x, p.y, -1)).toEqual([])
    expect(portsNear(p.x, p.y, Infinity)).toEqual([])
    expect(portOf('__proto__')).toBeNull()
    expect(portOf('')).toBeNull()
    expect(ferryBetween('__proto__', 'toString')).toBeNull()
  })
})

describe('coastline —— 与既有城镇数据集成', () => {
  it('每座既有城镇都能挂到最近的港口，距离不比别的港口远', () => {
    expect(TOWNS.length).toBe(9)
    for (const t of TOWNS) {
      const link = portForTown(t.id)
      expect(link).not.toBeNull()
      expect(PORTS).toContain(link!.port)
      expect(Number.isFinite(link!.distance)).toBe(true)
      expect(link!.distance).toBeGreaterThanOrEqual(0)
      for (const other of PORTS) {
        expect(link!.distance).toBeLessThanOrEqual(Math.hypot(t.x - other.x, t.y - other.y) + 1e-9)
      }
    }
  })

  it('城镇问问航线来自它挂靠的港口；未知/坏 id 返回空', () => {
    const link = portForTown('cun')!
    expect(ferriesForTown('cun')).toEqual(ferryRoutesFrom(link.port.id))
    expect(ferriesForTown('cun').length).toBeGreaterThan(0)
    expect(portForTown('__proto__')).toBeNull()
    expect(ferriesForTown('no-such-town')).toEqual([])
    expect(nearestPortTo(NaN, NaN)).toBeNull()
  })
})

describe('coastline —— 派生数据与呈现', () => {
  it('潮位有界、按周期循环，坏时刻回退平潮', () => {
    for (const ms of [0, 1000, TIDE_CYCLE_MS / 4, TIDE_CYCLE_MS / 2, 3 * TIDE_CYCLE_MS / 4]) {
      const tide = tideAt(ms)
      expect(tide.level).toBeGreaterThanOrEqual(-1)
      expect(tide.level).toBeLessThanOrEqual(1)
      expect(tideAt(ms)).toEqual(tide)
    }
    expect(tideAt(TIDE_CYCLE_MS).level).toBeCloseTo(tideAt(0).level, 10)
    expect(tideAt(NaN).phase).toBe('平潮')
    expect(tideAt(Infinity).phase).toBe('平潮')
  })

  it('高吃水航线只在涨到要求潮位时才通航', () => {
    const picky = { ...FERRY_ROUTES[0], minTide: 0.9 }
    expect(tideAt(TIDE_CYCLE_MS / 4).level).toBeGreaterThan(0.9)
    expect(tideAt(3 * TIDE_CYCLE_MS / 4).level).toBeLessThan(-0.9)
    expect(isFerryNavigable(picky, TIDE_CYCLE_MS / 4)).toBe(true)
    expect(isFerryNavigable(picky, 3 * TIDE_CYCLE_MS / 4)).toBe(false)
    expect(isFerryNavigable(picky, NaN)).toBe(false)
  })

  it('真表里的深吃水港口要求更高潮位，不能和浅港同判', () => {
    const deep = FERRY_ROUTES.find((r) => r.from === 'yuegang' || r.to === 'yuegang')!
    const shallow = FERRY_ROUTES.find((r) => r.from === 'qiongya' && r.to === 'xiangshan')!
    expect(deep.minTide).toBeGreaterThan(shallow.minTide)
    // 潮位 0.2：够浅港靠岸，不够深吃水的月港
    const ms = (Math.asin(0.2) / (2 * Math.PI)) * TIDE_CYCLE_MS
    expect(tideAt(ms).level).toBeCloseTo(0.2, 6)
    expect(isFerryNavigable(shallow, ms)).toBe(true)
    expect(isFerryNavigable(deep, ms)).toBe(false)
  })

  it('港口/船票文案与图例给的是可读的派生文字', () => {
    const p = PORTS[0]
    const r = FERRY_ROUTES[0]
    expect(portSign(p)).toContain(p.name)
    expect(portSign(p)).toContain(String(p.depth))
    expect(ferryTicketText(r)).toContain(portOf(r.from)!.name)
    expect(ferryTicketText(r)).toContain(String(r.fare))
    expect(coastLegend().map((l) => l.label)).toEqual(['港口', '渡轮航线', '潮汐带'])
    expect(coastLegend()).not.toBe(coastLegend())
  })
})

/**
 * W05-R5b：只查「有限 t 的确定性」与「港口 x/y 漂移」。
 * 断言一律用 startWith 点名港口，绝不用 includes(id) —— 后者会被航线错误串
 * (如 '航线 donglai>haimen 端点非法') 误满足，是一个 vacuous 断言。
 */
describe('coastline —— 有限 t 审计（窄范围）', () => {
  it('默认表通过，且重复调用结果一致', () => {
    const a = auditCoastlineFinite()
    expect(a.problems).toEqual([])
    expect(a.ok).toBe(true)
    expect(auditCoastlineFinite()).toEqual(a)
  })

  it('横向漂移必须被点名：y 没动、x 挪 5000 也要报错', () => {
    const drifted = { ...PORTS[0], x: PORTS[0].x + 5000 }
    const rep = auditCoastlineFinite({ ports: [drifted] })
    expect(rep.problems.some((p) => p.startsWith(`港口 ${drifted.id} 横向漂离锚点`))).toBe(true)
  })

  it('纵向漂移、非有限坐标与非有限 t 都各自报错，不静默跳过', () => {
    const driftedY = { ...PORTS[0], y: PORTS[0].y + 5000 }
    expect(auditCoastlineFinite({ ports: [driftedY] })
      .problems.some((p) => p.startsWith(`港口 ${driftedY.id} 漂离海岸`))).toBe(true)
    const nan = { ...PORTS[0], x: NaN }
    expect(auditCoastlineFinite({ ports: [nan] })
      .problems.some((p) => p.startsWith(`港口 ${nan.id} 坐标非有限`))).toBe(true)
    const badT = { ...PORTS[0], t: NaN }
    expect(auditCoastlineFinite({ ports: [badT] })
      .problems.some((p) => p.startsWith(`港口 ${badT.id} 锚点 t 非法`))).toBe(true)
  })

  it('非有限 t 采样被点名；有限 t 的确定性检查有真实样本', () => {
    const rep = auditCoastlineFinite({ tSamples: [NaN, Infinity, 0.25] })
    expect(rep.problems.filter((p) => p.startsWith('采样 t 非有限'))).toHaveLength(2)
    expect(rep.ok).toBe(false)
    expect(auditCoastlineFinite({ tSamples: [0.25] }).ok).toBe(true)
  })
})
