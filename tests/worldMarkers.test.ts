import { describe, it, expect } from 'vitest'
import * as worldMarkerApi from '../shared/world/worldMarkers'
import {
  provinceMarkers, gateMarkers, bossMarkers, activeBossMarker,
  portMarkers, landmarkMarkers, worldMarkers, worldMarkerLegend, markerById,
  sanitizeWorldMarkers, markerCaption, worldMarkerLegendRows, worldMarkerBadgeLine,
  auditWorldMarkers, auditMarkerTable, auditMarkerCaptions, WORLD_MARKER_KINDS,
  type WorldMarker, type WorldMarkerKind,
} from '../shared/world/worldMarkers'
import { CENTER_X, CENTER_Y, MAP_W, MAP_H, TICK_RATE } from '../shared/constants'
import { GATE_NODES, GATES, GATE_NODE_NAMES, gateAnchor } from '../shared/world/gateNetwork'
import { MOB_SPAWNS, MOBS } from '../shared/mobs'
import { WAYSTATIONS, waystationOf } from '../shared/waystation'
import { LANDMARKS, landmarkPos } from '../shared/world/landmarks'
import { worldMarkerPoints, markerCaptionPoint, auditWorldMarkerPoints } from '../client/ui/worldMarkerOverlay'
import * as overlayApi from '../client/ui/worldMarkerOverlay'
import { toMap, worldMapLayout } from '../client/ui/worldMap'
import { worldBossAt } from '../shared/worldBoss'

describe('世界地图标记 worldMarkers', () => {
  it('九域标记：id/名字取 GATE_NODES 与 GATE_NODE_NAMES，坐标按 3×3 格栅现算', () => {
    const marks = provinceMarkers()
    expect(marks).toHaveLength(9)
    expect(marks.map((m) => m.id)).toEqual([...GATE_NODES])
    expect(marks.map((m) => m.name)).toEqual(GATE_NODES.map((n) => GATE_NODE_NAMES[n]))
    // GATE_NODES 是行优先：下标直接给出列/行，不另抄一份格表
    marks.forEach((m, i) => {
      expect(m.kind).toBe('province' as WorldMarkerKind)
      expect(m.group).toBe('九域')
      expect(m.x).toBe(CENTER_X + ((i % 3) - 1) * MAP_W)
      expect(m.y).toBe(CENTER_Y + (Math.floor(i / 3) - 1) * MAP_H)
    })
    // 中州在格栅正中，正好是旧地图中心
    expect(marks[4]).toMatchObject({ id: 'zhongzhou', x: CENTER_X, y: CENTER_Y })
  })

  it('关隘标记：十二道关全部有真 id、名字与 gateAnchor 锚点', () => {
    const marks = gateMarkers()
    expect(marks).toHaveLength(12)
    expect(marks.map((m) => m.id)).toEqual(GATES.map((g) => g.id))
    marks.forEach((m) => {
      expect(m.kind).toBe('gate' as WorldMarkerKind)
      expect(m.group).toBe('关隘')
      expect(m.name).toBe(GATES.find((g) => g.id === m.id)!.name)
      expect(m).toMatchObject(gateAnchor(m.id)!)
    })
  })

  it('守关精英标记来自既有 elite 刷新点，不新增实体', () => {
    const marks = bossMarkers()
    const elites = MOB_SPAWNS.filter((s) => s.elite)
    expect(marks).toHaveLength(elites.length)
    marks.forEach((m, i) => {
      expect(m.kind).toBe('boss' as WorldMarkerKind)
      expect(m.group).toBe('世界首领')
      expect(m.id).toBe(elites[i].id)
      expect(m.name).toContain(MOBS[elites[i].type].name)
      expect(m).toMatchObject({ x: elites[i].x, y: elites[i].y })
    })
  })

  it('当前世界首领标记复用 worldBossAt 的窗口与数据；窗口外/坏 tick 为 null', () => {
    const b = activeBossMarker(0)!
    expect(b.id).toBe('boss-0-e1')
    expect(b.name).toBe('世界首领·红貂')
    expect(b).toMatchObject({ x: 210, y: 2359, kind: 'boss', group: '世界首领' })
    // 第二轮不开窗口
    expect(activeBossMarker(TICK_RATE * 300)).toBeNull()
    expect(activeBossMarker(NaN)).toBeNull()
    expect(activeBossMarker(Infinity)).toBeNull()
  })

  it('渡口标记从既有驿站碑文派生，id 全部是真驿站，不与地标类别重复', () => {
    const marks = portMarkers()
    const realIds = new Set<string>(WAYSTATIONS.map((w) => w.id))
    expect(marks.map((m) => m.id)).toEqual(['xigu1', 'xigu3', 'xigu4'])
    marks.forEach((m) => {
      expect(m.kind).toBe('port' as WorldMarkerKind)
      expect(m.group).toBe('渡口')
      expect(realIds.has(m.id)).toBe(true)
      expect(Number.isFinite(m.x) && Number.isFinite(m.y)).toBe(true)
    })
    // 溪谷东南渡驿的坐标走驿站表，渡口名走碑文标题
    const w3 = waystationOf('xigu3')!
    expect(marks.find((m) => m.id === 'xigu3')).toMatchObject({
      x: w3.x, y: w3.y, name: '东南渡驿',
    })
    // 浅滩渡是地标，留在地标类别里，不重复算作渡口
    expect(marks.map((m) => m.id)).not.toContain('lm-qiantan')
  })

  it('地标标记：八处既有地标的 id、名字与 landmarkPos 坐标', () => {
    const marks = landmarkMarkers()
    expect(marks).toHaveLength(LANDMARKS.length)
    marks.forEach((m, i) => {
      expect(m.kind).toBe('landmark' as WorldMarkerKind)
      expect(m.group).toBe('地标')
      expect(m.id).toBe(LANDMARKS[i].id)
      expect(m.name).toBe(LANDMARKS[i].name)
      expect(m).toMatchObject(landmarkPos(LANDMARKS[i]))
    })
  })

  it('汇总标记：38 个、按九域→关隘→首领→渡口→地标排序、id 唯一、确定可复现', () => {
    const marks = worldMarkers()
    expect(marks).toHaveLength(38)
    expect(marks.map((m) => m.kind)).toEqual([
      ...Array(9).fill('province'), ...Array(12).fill('gate'),
      ...Array(6).fill('boss'), ...Array(3).fill('port'), ...Array(8).fill('landmark'),
    ])
    expect(new Set(marks.map((m) => m.id)).size).toBe(marks.length)
    for (const m of marks) {
      expect(Number.isFinite(m.x) && Number.isFinite(m.y)).toBe(true)
    }
    expect(worldMarkers()).toEqual(marks)
  })

  it('图例逐类计数从标记现算，返回行是副本', () => {
    const rows = worldMarkerLegend()
    expect(rows).toEqual([
      { kind: 'province', label: '九域', count: 9 },
      { kind: 'gate', label: '关隘', count: 12 },
      { kind: 'boss', label: '世界首领', count: 6 },
      { kind: 'port', label: '渡口', count: 3 },
      { kind: 'landmark', label: '地标', count: 8 },
    ])
    expect(rows.reduce((s, r) => s + r.count, 0)).toBe(worldMarkers().length)
    rows[0].count = 999
    expect(worldMarkerLegend()[0].count).toBe(9)
  })

  it('markerById 只认真 id，坏输入/原型键回 null', () => {
    expect(markerById('g-zhongzhou-donghai')?.group).toBe('关隘')
    expect(markerById('lm-wangzhu')?.group).toBe('地标')
    expect(markerById('boss-nope')).toBeNull()
    expect(markerById('toString')).toBeNull()
    expect(markerById(42 as unknown as string)).toBeNull()
    expect(markerById(null)).toBeNull()
  })

  it('外部标记输入的窄守门：空/超长数组、非有限坐标、陌生 id、重复 id', () => {
    const p0 = provinceMarkers()[0]
    const g0 = gateMarkers()[0]
    const b0 = bossMarkers()[0]
    const raw = (m: WorldMarker) => ({
      id: m.id, kind: m.kind, name: m.name, x: m.x, y: m.y,
    })

    // 空数组直接返回空表
    expect(sanitizeWorldMarkers([])).toEqual([])

    // 非有限 x/y 的条目被丢掉，有限的那条留下
    expect(sanitizeWorldMarkers([
      { ...raw(p0), x: NaN },
      { ...raw(p0), x: Infinity },
      { ...raw(p0), y: -Infinity },
      { ...raw(g0), y: NaN },
      raw(b0),
    ]).map((m) => m.id)).toEqual([b0.id])

    // 陌生的 province/gate/boss id 被丢掉，真 id 留下
    expect(sanitizeWorldMarkers([
      { ...raw(p0), id: 'province-nope' },
      { ...raw(g0), id: 'gate-nope' },
      { ...raw(b0), id: 'boss-nope' },
      raw(p0),
    ]).map((m) => m.id)).toEqual([p0.id])

    // 重复 id 只保留第一条；两条的伪名都被 canonical 覆盖，保留首条等价
    expect(sanitizeWorldMarkers([
      { ...raw(p0), name: '首条' },
      { ...raw(p0), name: '次条' },
      raw(g0),
    ])).toEqual([markerById(p0.id), markerById(g0.id)])

    // 超过内建标记总数的批量输入整体拒绝
    const all = worldMarkers().map(raw)
    expect(all).toHaveLength(38)
    expect(sanitizeWorldMarkers([...all, raw(p0)])).toEqual([])
  })

  it('核心：真 id 的伪 name / 伪坐标按 markerById 的 canonical 值覆盖', () => {
    const p0 = provinceMarkers()[0]
    const g0 = gateMarkers()[0]
    const out = sanitizeWorldMarkers([
      { id: p0.id, kind: p0.kind, name: '伪名·中州', x: 12345, y: -6789 },
      { id: g0.id, kind: g0.kind, name: '伪关隘', x: 1e6, y: -1e6 },
    ])
    expect(out).toEqual([markerById(p0.id), markerById(g0.id)])
    expect(out[0]).toMatchObject({ name: p0.name, x: p0.x, y: p0.y, group: '九域' })
    expect(out[1]).toMatchObject({ name: g0.name, x: g0.x, y: g0.y, group: '关隘' })
    expect(out.some((m) => m.name.includes('伪'))).toBe(false)
  })

  it('边界：单条 canonicalMarkerOf 取真表，坏类型 / 非有限 / 错 kind / 原型键回 null', () => {
    const p0 = provinceMarkers()[0]
    const g0 = gateMarkers()[0]

    // 有限极值的伪坐标与伪名同样被真表覆盖
    expect(worldMarkerApi.canonicalMarkerOf({
      id: p0.id, kind: p0.kind, name: '伪', x: Number.MAX_VALUE, y: -Number.MAX_VALUE,
    })).toEqual(markerById(p0.id))
    expect(worldMarkerApi.canonicalMarkerOf({
      id: g0.id, kind: g0.kind, name: '', x: Number.MIN_VALUE, y: -0,
    })).toEqual(markerById(g0.id))

    // 单条守门与批量守门同口径：非对象 / 原型键 id / 错 kind / 非有限坐标 / 坏 name 全部回 null
    expect(worldMarkerApi.canonicalMarkerOf(null)).toBeNull()
    expect(worldMarkerApi.canonicalMarkerOf(42)).toBeNull()
    expect(worldMarkerApi.canonicalMarkerOf({ id: 'toString', kind: p0.kind, name: 'x', x: 0, y: 0 })).toBeNull()
    expect(worldMarkerApi.canonicalMarkerOf({ id: p0.id, kind: g0.kind, name: p0.name, x: p0.x, y: p0.y })).toBeNull()
    expect(worldMarkerApi.canonicalMarkerOf({ id: p0.id, kind: p0.kind, name: p0.name, x: Infinity, y: p0.y })).toBeNull()
    expect(worldMarkerApi.canonicalMarkerOf({ id: p0.id, kind: p0.kind, name: 7, x: p0.x, y: p0.y })).toBeNull()
  })

  it('集成：标记投影走全屏地图 toMap，中州落在图心，活跃首领与 worldBossAt 对齐', () => {
    const l = worldMapLayout(1280, 720)
    const marks = worldMarkers()
    const pts = worldMarkerPoints(l, 0)

    // 桥接不新造标记：数量/顺序/名字/分组与标记表逐项一致
    expect(pts).toHaveLength(marks.length)
    pts.forEach((p, i) => {
      expect(p.id).toBe(marks[i].id)
      expect(p.kind).toBe(marks[i].kind)
      expect(p.name).toBe(marks[i].name)
      expect(p.group).toBe(marks[i].group)
      // 屏幕像素完全交给既有投影函数，桥接层不另抄一份公式
      expect(p.sx).toBe(toMap(marks[i].x, marks[i].y, l).x)
      expect(p.sy).toBe(toMap(marks[i].x, marks[i].y, l).y)
      expect(Number.isFinite(p.sx) && Number.isFinite(p.sy)).toBe(true)
    })

    // 中州在 3×3 格栅正中，投影应落在地图正方形正中
    const zhongzhou = pts.find((p) => p.id === 'zhongzhou')!
    expect(zhongzhou.sx).toBeCloseTo(l.x + l.size / 2, 6)
    expect(zhongzhou.sy).toBeCloseTo(l.y + l.size / 2, 6)

    // 当前首领那一座标记点亮，窗口外全灭；判据与 worldBossAt 的 spawnId 同源
    const boss = worldBossAt(0)!
    expect(pts.filter((p) => p.active).map((p) => p.id)).toEqual([boss.spawnId])
    expect(worldMarkerPoints(l, TICK_RATE * 300).every((p) => !p.active)).toBe(true)
  })

  it('集成：外部候选先过 canonical 守门再投影，伪坐标不进 toMap，active 同源', () => {
    const l = worldMapLayout(1280, 720)
    const input = worldMarkers().map((m) => ({
      id: m.id, kind: m.kind, name: '伪名', x: Number.MAX_VALUE, y: -Number.MAX_VALUE,
    }))
    // 38 条候选的伪名与伪坐标全被真表覆盖，投影结果应与内建标记逐项一致
    const pts = overlayApi.sanitizedWorldMarkerPoints(l, 0, input)
    expect(pts).toEqual(worldMarkerPoints(l, 0))
    expect(pts.map((p) => p.name)).toEqual(worldMarkers().map((m) => m.name))
    expect(pts.every((p) => Number.isFinite(p.sx) && Number.isFinite(p.sy))).toBe(true)
    expect(auditWorldMarkerPoints(pts)).toEqual([])
    // 活跃首领判据仍只用 worldBossAt.spawnId，不受外部候选影响
    expect(pts.filter((p) => p.active).map((p) => p.id)).toEqual([worldBossAt(0)!.spawnId])
    expect(overlayApi.sanitizedWorldMarkerPoints(l, TICK_RATE * 300, input).every((p) => !p.active)).toBe(true)
    // 陌生 id 在守门处被丢掉，不产生任何图元
    expect(overlayApi.sanitizedWorldMarkerPoints(l, 0, [
      ...input.slice(0, 2), { id: 'nope', kind: 'province', name: '伪', x: 0, y: 0 },
    ])).toHaveLength(2)
  })

  it('派生：标记说明行取分组/名字/脚下带名，当前首领额外标注且判据同源', () => {
    // 中州在图心，脚下是竹林带（provinceLoreAt 现算，不另抄带名）
    expect(markerCaption('zhongzhou', 0)).toBe('九域 · 中州（竹林）')
    // e1 是当前首领的刷新点：窗口内标「此刻首领」，窗口外只报身份
    expect(markerCaption('e1', 0)).toBe('世界首领 · 守关精英·红貂（乱石岗） · 此刻首领')
    expect(markerCaption('e1', TICK_RATE * 300)).toBe('世界首领 · 守关精英·红貂（乱石岗）')
    // 非当前首领的守关精英不带标注
    expect(markerCaption('e4', 0)).toBe('世界首领 · 守关精英·红貂（乱石岗）')
    expect(markerCaption('nope', 0)).toBe('')
  })

  it('派生：图例行按 kind 上色并带现算计数，文案不另抄常量', () => {
    const rows = worldMarkerLegendRows()
    expect(rows.map((r) => r.text)).toEqual(['九域 9', '关隘 12', '世界首领 6', '渡口 3', '地标 8'])
    expect(rows.map((r) => r.kind)).toEqual(worldMarkerLegend().map((r) => r.kind))
    expect(rows.every((r) => Number.isInteger(r.color) && r.color > 0)).toBe(true)
    expect(new Set(rows.map((r) => r.color)).size).toBe(rows.length)
    rows[0].count = 999
    expect(worldMarkerLegendRows()[0].count).toBe(9)
  })

  it('派生：角标一行汇总各类计数与当前首领名/倍率，窗口外说暂无', () => {
    const tally = '九域 9 · 关隘 12 · 世界首领 6 · 渡口 3 · 地标 8'
    expect(worldMarkerBadgeLine(0)).toBe(`${tally} · 首领 世界首领·红貂 血×3 经×5 掉×3`)
    expect(worldMarkerBadgeLine(TICK_RATE * 300)).toBe(`${tally} · 暂无首领`)
  })

  it('派生：带屏幕位置的说明点复用 toMap 投影与说明文案', () => {
    const l = worldMapLayout(1280, 720)
    const p = markerCaptionPoint(l, 0, 'zhongzhou')!
    expect(p.sx).toBe(toMap(4800, 4800, l).x)
    expect(p.sy).toBe(toMap(4800, 4800, l).y)
    expect(p.text).toBe('九域 · 中州（竹林）')
    const b = markerCaptionPoint(l, 0, 'e1')!
    expect(b.sx).toBe(toMap(210, 2359, l).x)
    expect(b.text).toBe('世界首领 · 守关精英·红貂（乱石岗） · 此刻首领')
    expect(markerCaptionPoint(l, 0, 'nope')).toBeNull()
  })

  it('派生：外部候选的图上说明点只引用真名真坐标，伪名不进文案', () => {
    const l = worldMapLayout(1280, 720)
    const input = worldMarkers().map((m) => ({
      id: m.id, kind: m.kind, name: `伪名${m.id}`, x: Number.MAX_VALUE, y: -Number.MAX_VALUE,
    }))
    const pts = overlayApi.sanitizedMarkerCaptionPoints(l, 0, input)
    // 说明点逐项等于内建表的说明点：坐标走真表投影，文案走真表名字
    expect(pts).toEqual(worldMarkers().map((m) => markerCaptionPoint(l, 0, m.id)!))
    expect(pts.some((p) => p.text.includes('伪名'))).toBe(false)
    const zhongzhou = pts.find((p) => p.text === '九域 · 中州（竹林）')!
    expect(zhongzhou.sx).toBe(toMap(4800, 4800, l).x)
    expect(zhongzhou.sy).toBe(toMap(4800, 4800, l).y)
    const bossText = (t: number) => overlayApi.sanitizedMarkerCaptionPoints(l, t, input)
      .find((p) => p.text.includes('守关精英·红貂'))!.text
    expect(bossText(0)).toBe('世界首领 · 守关精英·红貂（乱石岗） · 此刻首领')
    expect(bossText(TICK_RATE * 300)).toBe('世界首领 · 守关精英·红貂（乱石岗）')
    // 陌生 id 不产出说明点
    expect(overlayApi.sanitizedMarkerCaptionPoints(l, 0, [
      { id: 'nope', kind: 'province', name: '伪名', x: 0, y: 0 },
    ])).toEqual([])
  })

  it('审计：内建标记表各项不变量成立时返回空清单，kind 顺序冻结共享', () => {
    expect(auditWorldMarkers()).toEqual([])
    expect(WORLD_MARKER_KINDS).toEqual(['province', 'gate', 'boss', 'port', 'landmark'])
    expect(Object.isFrozen(WORLD_MARKER_KINDS)).toBe(true)
  })

  it('审计：坏表被逐项抓出（重复 id / 缺图例 / 缺标记 / 陌生类 / 计数不符 / 分组不符）', () => {
    const marks = worldMarkers()
    const rows = worldMarkerLegend()
    const issuesOf = (ms: WorldMarker[], rs: typeof rows) => auditMarkerTable(ms, rs)

    expect(issuesOf([...marks, marks[0]], rows).some((s) => s.includes('重复 id'))).toBe(true)
    expect(issuesOf(marks, rows.filter((r) => r.kind !== 'port')).some((s) => s.includes('缺图例行'))).toBe(true)
    expect(issuesOf(marks.filter((m) => m.kind !== 'port'), rows).some((s) => s.includes('缺标记'))).toBe(true)
    const extra = [...rows, { kind: 'nope', label: '错类', count: 0 }] as unknown as typeof rows
    expect(issuesOf(marks, extra).some((s) => s.includes('陌生图例类'))).toBe(true)
    expect(issuesOf(marks, rows.map((r, i) => i === 0 ? { ...r, count: 99 } : r)).some((s) => s.includes('计数不符'))).toBe(true)
    expect(issuesOf(marks.map((m, i) => i === 0 ? { ...m, group: '错分组' } : m), rows).some((s) => s.includes('分组不符'))).toBe(true)
    // 正常表不报任何问题
    expect(issuesOf(marks, rows)).toEqual([])
  })

  it('审计：同种多条图例行时每一条的 label 都要与标记分组一致', () => {
    const marks = worldMarkers()
    const rows = [
      ...worldMarkerLegend(),
      { kind: 'province' as const, label: '错分组', count: 9 },
    ]
    expect(auditMarkerTable(marks, rows).some((s) => s.includes('分组不符'))).toBe(true)
  })

  it('审计：canonical 漂移审计抓出伪名/伪坐标/伪分组，sanitize 后的表无漂移', () => {
    const marks = worldMarkers()
    expect(worldMarkerApi.auditMarkerCanonical(marks)).toEqual([])

    const fake = {
      ...marks[0], name: '伪名', x: Number.MAX_VALUE, y: -Number.MAX_VALUE,
      group: '伪分组', kind: 'port' as WorldMarkerKind,
    }
    const issues = worldMarkerApi.auditMarkerCanonical([fake])
    expect(issues.some((s) => s.includes('名字漂移'))).toBe(true)
    expect(issues.some((s) => s.includes('x 漂移'))).toBe(true)
    expect(issues.some((s) => s.includes('y 漂移'))).toBe(true)
    expect(issues.some((s) => s.includes('分组漂移'))).toBe(true)
    expect(issues.some((s) => s.includes('kind 漂移'))).toBe(true)
    expect(worldMarkerApi.auditMarkerCanonical([{ ...marks[0], id: 'nope' }])).toEqual(['nope 非真 id'])

    const input = marks.map((m) => ({
      id: m.id, kind: m.kind, name: '伪名', x: Number.MAX_VALUE, y: -Number.MAX_VALUE,
    }))
    expect(worldMarkerApi.auditMarkerCanonical(sanitizeWorldMarkers(input))).toEqual([])
    // 总审计也把这个维度纳入；内建表仍全绿
    expect(auditWorldMarkers()).toEqual([])
  })

  it('审计：说明行必须引用标记自身的分组与名字，坏的解析函数被抓出', () => {
    const marks = worldMarkers()
    expect(auditMarkerCaptions(marks, (id) => markerCaption(id, 0))).toEqual([])
    expect(auditMarkerCaptions([marks[0]], () => '随便写').some((s) => s.includes('说明未引用真名'))).toBe(true)
  })

  it('审计：投影图元有限且 id 唯一，坏点被抓出', () => {
    const pts = worldMarkerPoints(worldMapLayout(1280, 720), 0)
    expect(auditWorldMarkerPoints(pts)).toEqual([])
    expect(auditWorldMarkerPoints([
      { ...pts[0], sx: NaN }, { ...pts[0], sy: Infinity }, pts[1], pts[1],
    ]).some((s) => s.includes('投影非有限'))).toBe(true)
    expect(auditWorldMarkerPoints([
      { ...pts[0], sx: NaN }, pts[1], pts[1],
    ]).some((s) => s.includes('重复 id'))).toBe(true)
  })
})
