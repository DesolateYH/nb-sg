import { describe, it, expect } from 'vitest'
import {
  GATES, gateOf, isGateId, gateBetween, shortestGateRoute, routeToll, routeHops,
  gateAnchor, gateApproach, gateBand,
  GATE_NODE_NAMES, gateNodeName, gateRouteText, gateLegendRows,
  auditGateData, auditGateNetwork,
  type Gate, type GateId, type GateNode, type RouteOptions,
} from '../shared/world/gateNetwork'
import { TOWNS } from '../shared/world/towns'
import { waystationOf } from '../shared/waystation'
import { regionAt } from '../shared/world/regions'

describe('九域关隘路网 gateNetwork', () => {
  const nodes: GateNode[] = [
    'beimo', 'tianqiong', 'donglai',
    'xichui', 'zhongzhou', 'donghai',
    'huoshan', 'youxu', 'nanjiang',
  ]

  it('十二道关隘连接九域的相邻对：每条边两端是真域且不同，无重复边', () => {
    expect(GATES).toHaveLength(12)
    const seen = new Set<string>()
    for (const g of GATES) {
      expect(nodes).toContain(g.from)
      expect(nodes).toContain(g.to)
      expect(g.from).not.toBe(g.to)
      const key = [g.from, g.to].sort().join('|')
      expect(seen.has(key), key).toBe(false)
      seen.add(key)
      expect(g.toll).toBeGreaterThan(0)
      expect(g.capacity).toBeGreaterThan(0)
      expect(Number.isFinite(g.openAt)).toBe(true)
    }
  })

  it('gateOf / isGateId 收窄不受信任的 id', () => {
    expect(gateOf('g-zhongzhou-donghai')?.name).toBe('东海关')
    expect(gateOf('g-nope')).toBeNull()
    expect(gateOf('toString')).toBeNull()
    expect(gateOf(42 as unknown as string)).toBeNull()
    expect(isGateId('g-beimo-tianqiong')).toBe(true)
    expect(isGateId('nope')).toBe(false)
  })

  it('gateBetween 找到相邻两域之间唯一的关隘', () => {
    expect(gateBetween('zhongzhou', 'donghai')?.id).toBe('g-zhongzhou-donghai')
    expect(gateBetween('donghai', 'zhongzhou')?.id).toBe('g-zhongzhou-donghai')
    expect(gateBetween('beimo', 'nanjiang')).toBeNull()
  })

  it('最短路：相邻域直接过关，toll 就是那一关的过路费', () => {
    const route = shortestGateRoute('zhongzhou', 'donghai')!
    expect(route.gates).toEqual(['g-zhongzhou-donghai'])
    expect(route.nodes).toEqual(['zhongzhou', 'donghai'])
    expect(route.hops).toBe(1)
    expect(route.toll).toBe(35)
  })

  it('最短路：跨越九域按过路费求和取全局最优，不是逐段贪心', () => {
    // beimo→tianqiong(40)→zhongzhou(30)→youxu(30)→nanjiang(30) = 130
    // 经 xichui 的路线是 140，经 donghai 的是 175 —— 最优唯一。
    const route = shortestGateRoute('beimo', 'nanjiang')!
    expect(route.gates).toEqual([
      'g-beimo-tianqiong', 'g-tianqiong-zhongzhou',
      'g-zhongzhou-youxu', 'g-youxu-nanjiang',
    ])
    expect(route.nodes).toEqual(['beimo', 'tianqiong', 'zhongzhou', 'youxu', 'nanjiang'])
    expect(route.toll).toBe(130)
    expect(route.hops).toBe(4)
  })

  it('未开启的关隘被绕行：now=0 时天中关(openAt=100)不可走', () => {
    const route = shortestGateRoute('beimo', 'nanjiang', { now: 0 })!
    expect(route.gates).not.toContain('g-tianqiong-zhongzhou')
    expect(route.gates).toEqual([
      'g-beimo-xichui', 'g-xichui-zhongzhou',
      'g-zhongzhou-youxu', 'g-youxu-nanjiang',
    ])
    expect(route.toll).toBe(140)
  })

  it('容量满的关隘被绕行：东海关用满后不能再走', () => {
    const used = { 'g-zhongzhou-donghai': 3 }
    const route = shortestGateRoute('zhongzhou', 'donghai', { used })!
    expect(route.gates).not.toContain('g-zhongzhou-donghai')
    expect(route.nodes[route.nodes.length - 1]).toBe('donghai')
    // 绕行 zhongzhou→youxu(30)→nanjiang(30)→donghai(35) = 95
    expect(route.toll).toBe(95)
  })

  it('同域返回零跳路线；孤岛/坏 id 返回 null，绝不产出半截路线', () => {
    expect(shortestGateRoute('zhongzhou', 'zhongzhou')).toEqual({
      nodes: ['zhongzhou'], gates: [], toll: 0, hops: 0,
    })
    const ids = nodes as string[]
    for (const from of ids) {
      for (const to of ids) {
        const r = shortestGateRoute(from as GateNode, to as GateNode)
        expect(r, `${from}->${to}`).not.toBeNull()
        expect(r!.nodes[0]).toBe(from)
        expect(r!.nodes[r!.nodes.length - 1]).toBe(to)
        expect(r!.gates).toHaveLength(r!.hops)
      }
    }
    expect(shortestGateRoute('nope' as GateNode, 'zhongzhou')).toBeNull()
  })

  it('routeToll / routeHops 逐关求和，未知 id 计 0 且不产 NaN', () => {
    const gates: GateId[] = ['g-beimo-tianqiong', 'g-tianqiong-zhongzhou']
    expect(routeToll(gates)).toBe(70)
    expect(routeHops(gates)).toBe(2)
    expect(routeToll(['g-nope' as GateId])).toBe(0)
    expect(routeToll(null as unknown as GateId[])).toBe(0)
    expect(routeHops(null as unknown as GateId[])).toBe(0)
  })

  it('守门：options 为 null / 坏形状时按默认值处理，不抛 TypeError', () => {
    const baseline = shortestGateRoute('beimo', 'nanjiang')
    expect(shortestGateRoute('beimo', 'nanjiang', null as unknown as RouteOptions)).toEqual(baseline)
    expect(shortestGateRoute('beimo', 'nanjiang', 42 as unknown as RouteOptions)).toEqual(baseline)
    expect(shortestGateRoute('beimo', 'nanjiang', 'x' as unknown as RouteOptions)).toEqual(baseline)
  })

  it('守门：used 的原型链属性不算已用量，否则继承键会凭空封死一道关', () => {
    const inherited = Object.create({ 'g-beimo-tianqiong': 999 })
    const route = shortestGateRoute('beimo', 'tianqiong', { used: inherited })!
    expect(route.gates).toEqual(['g-beimo-tianqiong'])
    expect(shortestGateRoute('beimo', 'tianqiong', {
      used: { 'g-beimo-tianqiong': 999 },
    })!.gates).not.toEqual(['g-beimo-tianqiong'])
  })

  it('边界：NaN/±Infinity 的 now 与 NaN/字符串容量都安全回退，不产 NaN', () => {
    for (const now of [NaN, Infinity, -Infinity]) {
      const route = shortestGateRoute('beimo', 'nanjiang', { now })
      expect(route).not.toBeNull()
      expect(Number.isFinite(route!.toll)).toBe(true)
    }
    const route = shortestGateRoute('beimo', 'nanjiang', {
      used: { 'g-beimo-tianqiong': NaN, 'g-beimo-xichui': 'full' as unknown as number },
    })
    expect(route).not.toBeNull()
    expect(Number.isFinite(route!.toll)).toBe(true)
  })

  it('集成：关隘锚点由九域格栅现算，中州四邻落在旧地图边界上', () => {
    for (const g of GATES) {
      const a = gateAnchor(g.id)!
      expect(Number.isFinite(a.x) && Number.isFinite(a.y), g.id).toBe(true)
    }
    expect(gateAnchor('g-xichui-zhongzhou')).toEqual({ x: 0, y: 4800 })
    expect(gateAnchor('g-zhongzhou-donghai')).toEqual({ x: 9600, y: 4800 })
    expect(gateAnchor('g-tianqiong-zhongzhou')).toEqual({ x: 4800, y: 0 })
    expect(gateAnchor('g-zhongzhou-youxu')).toEqual({ x: 4800, y: 9600 })
    expect(gateAnchor('nope')).toBeNull()
  })

  it('集成：接驳城镇与车费都取既有 TOWNS/WAYSTATIONS 的真对象，不另造表', () => {
    for (const g of GATES) {
      const ap = gateApproach(g.id)!
      expect(TOWNS).toContain(ap.town)
      expect(waystationOf(ap.town.id)?.fee).toBe(ap.fee)
      expect(gateApproach('nope')).toBeNull()
    }
    // 西陲关在旧地图西边界，最近的真据点是古迹西驿（guji4）
    expect(gateApproach('g-xichui-zhongzhou')!.town.id).toBe('guji4')
  })

  it('集成：关隘所在带由 regionAt 现算，域外关隘不给假带', () => {
    expect(gateBand('g-xichui-zhongzhou')).toBe(regionAt(0, 4800)?.id)
    expect(gateBand('g-beimo-tianqiong')).toBeNull()
    expect(gateBand('nope')).toBeNull()
  })

  it('派生：九域展示名与关隘文案表覆盖全部 id，坏输入给空串', () => {
    expect(GATE_NODE_NAMES.zhongzhou).toBe('中州')
    expect(GATE_NODE_NAMES.beimo).toBe('北漠')
    expect(GATE_NODE_NAMES.nanjiang).toBe('南疆')
    expect(gateNodeName('nope')).toBe('')
    expect(gateNodeName('toString')).toBe('')
    for (const g of GATES) {
      expect(gateNodeName(g.from), g.id).not.toBe('')
      expect(gateNodeName(g.to), g.id).not.toBe('')
    }
  })

  it('呈现：路线文案逐关列名并带上总过路费，不是只说「有路」', () => {
    const route = shortestGateRoute('beimo', 'nanjiang')!
    expect(gateRouteText(route)).toBe('北陉关 → 天中关 → 中幽关 → 幽南关 · 130 五铢 · 4 关')
    expect(gateRouteText(shortestGateRoute('zhongzhou', 'zhongzhou')!)).toBe('已在中州')
    expect(gateRouteText(null)).toBe('无路可走')
  })

  it('呈现：图例行按关隘列出费用/容量/开启时刻，并按 now 标注是否可走', () => {
    const rows = gateLegendRows()
    expect(rows).toHaveLength(12)
    expect(rows).toEqual(gateLegendRows())
    const tian = rows.find((r) => r.id === 'g-tianqiong-zhongzhou')!
    expect(tian.name).toBe('天中关')
    expect(tian.text).toContain('第100刻开')
    expect(tian.open).toBe(true)
    expect(gateLegendRows(0).find((r) => r.id === 'g-tianqiong-zhongzhou')!.open).toBe(false)
    expect(rows.every((r) => r.text.includes('五铢') && r.text.includes('队'))).toBe(true)
  })

  it('审计：数据体检抓出负费用/坏时刻/坏端点/重复边，真数据零问题', () => {
    expect(auditGateData(GATES)).toEqual([])
    const bad = [
      { id: 'g-beimo-tianqiong', name: 'x', from: 'beimo', to: 'tianqiong', toll: -1, capacity: 6, openAt: 0 },
      { id: 'g-x', name: 'x', from: 'beimo', to: 'tianqiong', toll: 5, capacity: 6, openAt: NaN },
      { id: 'g-y', name: 'x', from: 'beimo', to: 'nope', toll: 5, capacity: 6, openAt: 0 },
    ] as unknown as Gate[]
    const problems = auditGateData(bad)
    expect(problems.some((p) => p.includes('toll'))).toBe(true)
    expect(problems.some((p) => p.includes('openAt'))).toBe(true)
    expect(problems.some((p) => p.includes('端点'))).toBe(true)
    expect(problems.some((p) => p.includes('重复'))).toBe(true)
  })

  it('审计：整图连通、无孤立域/重复边，报告确定可复现', () => {
    const report = auditGateNetwork()
    expect(report.nodes).toBe(9)
    expect(report.gates).toBe(12)
    expect(report.connected).toBe(true)
    expect(report.isolated).toEqual([])
    expect(report.duplicatePairs).toEqual([])
    expect(report.badGates).toEqual([])
    expect(report.deterministic).toBe(true)
    expect(report).toEqual(auditGateNetwork())
  })

  it('审计：导出数据与对象冻结，外部误改不会污染路网', () => {
    expect(Object.isFrozen(GATES)).toBe(true)
    expect(auditGateNetwork().frozen).toBe(true)
    const g = gateOf('g-beimo-tianqiong')! as { toll: number }
    let threw = false
    try { g.toll = 9999 } catch { threw = true }
    expect(threw).toBe(true)
    expect(gateOf('g-beimo-tianqiong')!.toll).toBe(40)
    expect(shortestGateRoute('beimo', 'nanjiang')!.toll).toBe(130)
  })
})
