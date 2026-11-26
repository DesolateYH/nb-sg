/**
 * 全域体检（shared/world/worldAudit.ts）的行为测试。
 *
 * 把各子系统的既有审计汇成一份报告：地标几何、普查合计、海岸港口、
 * 幽墟层级、商队路网、图志汇总。全部现算、纯读取、不进协议。
 */
import { describe, expect, it } from 'vitest'
import {
  worldAudit, auditWorldParts, worldConnectivity, worldAuditText, worldAuditLegend,
  worldSelfAudit, worldSelfAuditData,
} from '../shared/world/worldAudit'
import { TRADE_ROUTES } from '../shared/world/tradeRoutes'
import { LAYERS, SEAL_GATES } from '../shared/world/underworld'

describe('worldAudit —— 全域体检核心', () => {
  it('真世界零问题，六个分项都在，报告可复现', () => {
    const report = worldAudit()
    expect(report.ok).toBe(true)
    expect(report.problems).toEqual([])
    expect(report.checked).toBeGreaterThan(0)
    expect(report.deterministic).toBe(true)
    expect(report.parts.landmarks).toBeGreaterThan(0)
    expect(report.parts.census).toBe(true)
    expect(report.parts.coastline).toBe(true)
    expect(report.parts.underworld).toBe(true)
    expect(report.parts.trade).toBe(true)
    expect(report.parts.atlas).toBe(true)
    expect(report).toEqual(worldAudit())
  })
})

describe('auditWorldParts —— 可注入分项体检', () => {
  it('坏分项逐条带前缀报出，ok 随之失败', () => {
    const r = auditWorldParts({
      landmarks: { ok: false, checked: 2, problems: ['坐标出图'] },
      census: { ok: false, mismatch: ['mobs: 1 != 2'], bandCount: 4 },
      coastline: { ok: false, problems: ['港口漂离海岸'] },
      underworld: { ok: false, problems: ['层序越界'] },
      trade: { ok: false, problems: ['关税非法'] },
      atlas: { ok: false, problems: ['重复 id'] },
    })
    expect(r.ok).toBe(false)
    expect(r.problems).toContain('地标:坐标出图')
    expect(r.problems).toContain('普查:mobs: 1 != 2')
    expect(r.problems).toContain('海岸:港口漂离海岸')
    expect(r.problems).toContain('幽墟:层序越界')
    expect(r.problems).toContain('商路:关税非法')
    expect(r.problems).toContain('图志:重复 id')
    expect(r.parts.landmarks).toBe(2)
    expect(r.parts.census).toBe(false)
  })

  it('分项 ok=false 但空问题清单也要报出来，不让静默失败漏网', () => {
    const r = auditWorldParts({ coastline: { ok: false, problems: [] } })
    expect(r.problems).toContain('海岸:未通过')
    expect(r.parts.coastline).toBe(false)
  })

  it('全绿分项零问题；坏输入明确拒绝', () => {
    const good = auditWorldParts({
      landmarks: { ok: true, checked: 10, problems: [] },
      census: { ok: true, mismatch: [], bandCount: 4 },
    })
    expect(good.ok).toBe(true)
    expect(good.problems).toEqual([])
    expect(good.parts.landmarks).toBe(10)
    expect(auditWorldParts(null).problems).toEqual(['输入非法'])
  })
})

describe('worldConnectivity —— 跨域图连通', () => {
  it('陆路/海路/幽墟三张图都连通，无孤立节点，报告确定', () => {
    const g = worldConnectivity()
    expect(g.nodes).toBeGreaterThan(0)
    expect(g.edges).toBeGreaterThan(0)
    expect(g.components).toBe(3)
    expect(g.isolated).toEqual([])
    expect(g.deterministic).toBe(true)
    expect(g).toEqual(worldConnectivity())
  })

  it('节点与边计数取自既有表，不另抄常量', () => {
    const g = worldConnectivity()
    const endpoints = new Set(TRADE_ROUTES.flatMap((r) => [r.from, r.to]))
    for (const l of LAYERS) endpoints.add(`uw:${l.index}`)
    expect(g.nodes).toBe(endpoints.size)
    expect(g.edges).toBe(TRADE_ROUTES.length + SEAL_GATES.length)
    expect(g.largest).toBeLessThanOrEqual(g.nodes)
    expect(g.largest).toBeGreaterThan(0)
  })
})

describe('worldAudit 文案与图例', () => {
  const report = worldAudit()

  it('摘要串点名通过状态、检查项数与问题数，坏报告给空串', () => {
    const text = worldAuditText(report)
    expect(text).toContain('全域体检')
    expect(text).toContain('通过')
    expect(text).toContain(`${report.checked}`)
    expect(text).toContain('0 条')
    const bad = { ...report, ok: false, problems: ['地标:坐标出图'] }
    expect(worldAuditText(bad)).toContain('地标:坐标出图')
    expect(worldAuditText(null)).toBe('')
  })

  it('图例六项、色号有限、每次新数组，坏报告空数组', () => {
    const rows = worldAuditLegend(report)
    expect(rows).toHaveLength(6)
    expect(rows.map((r) => r.key)).toEqual([
      'landmarks', 'census', 'coastline', 'underworld', 'trade', 'atlas',
    ])
    for (const r of rows) {
      expect(Number.isFinite(r.color)).toBe(true)
      expect(r.ok).toBe(true)
    }
    expect(worldAuditLegend(report)).not.toBe(rows)
    rows[0].label = '改过'
    expect(worldAuditLegend(report)[0].label).not.toBe('改过')
    expect(worldAuditLegend(null)).toEqual([])
  })
})

describe('worldSelfAudit —— R5 元审计', () => {
  it('真世界自检零问题，报告可复现', () => {
    const r = worldSelfAudit()
    expect(r.ok).toBe(true)
    expect(r.problems).toEqual([])
    expect(r.checked).toBeGreaterThan(0)
    expect(r.deterministic).toBe(true)
    expect(r).toEqual(worldSelfAudit())
  })

  it('坏报告 / 坏连通图被抓出，坏输入明确拒绝', () => {
    const goodReport = worldAudit()
    const goodGraph = worldConnectivity()
    const r = worldSelfAuditData({
      report: { ...goodReport, ok: false, problems: ['地标:出界'] },
      graph: { ...goodGraph, isolated: ['cun'], components: 4 },
    })
    expect(r.problems.some((p) => p.includes('体检'))).toBe(true)
    expect(r.problems.some((p) => p.includes('图'))).toBe(true)
    expect(worldSelfAuditData(null).problems).toEqual(['输入非法'])
  })
})
