/**
 * 全域体检 —— 把各世界子系统既有的审计汇成一份报告。
 *
 * 不重写任何判据：地标几何、普查合计、海岸港口、幽墟层级、商队路网、
 * 图志汇总各自已有审计，这里只汇总、加前缀、查确定性。纯读取，
 * 不进协议、不进存档；新增子系统只要接进 collect 就自动纳入体检。
 */
import { auditLandmarks } from './landmarks'
import { censusTotals } from './census'
import { auditCoastlineFinite } from './coastline'
import { auditUnderworld } from './underworld'
import { auditTradeRoutes } from './tradeRoutes'
import { auditGrandAtlas } from './grandAtlas'
import { TRADE_ROUTES } from './tradeRoutes'
import { SEAL_GATES, LAYERS } from './underworld'

export interface WorldAuditParts {
  landmarks: number
  census: boolean
  coastline: boolean
  underworld: boolean
  trade: boolean
  atlas: boolean
}

export interface WorldAuditReport {
  ok: boolean
  problems: string[]
  checked: number
  deterministic: boolean
  parts: WorldAuditParts
}

function collect(): Omit<WorldAuditReport, 'ok' | 'deterministic'> {
  const problems: string[] = []
  const landmarks = auditLandmarks()
  for (const p of landmarks.problems) problems.push(`地标:${p}`)
  const census = censusTotals()
  for (const p of census.mismatch) problems.push(`普查:${p}`)
  const coastline = auditCoastlineFinite()
  for (const p of coastline.problems) problems.push(`海岸:${p}`)
  const underworld = auditUnderworld()
  for (const p of underworld.problems) problems.push(`幽墟:${p}`)
  const trade = auditTradeRoutes()
  for (const p of trade.problems) problems.push(`商路:${p}`)
  const atlas = auditGrandAtlas()
  for (const p of atlas.problems) problems.push(`图志:${p}`)
  return {
    problems,
    checked: landmarks.checked + Object.keys(census.bandSum).length
      + underworld.layers + underworld.gates + underworld.zones
      + trade.land + trade.sea + atlas.regions + atlas.routes,
    parts: {
      landmarks: landmarks.checked,
      census: census.ok,
      coastline: coastline.ok,
      underworld: underworld.ok,
      trade: trade.ok,
      atlas: atlas.ok,
    },
  }
}

/** 全域报告：两次独立采集逐字相等才算确定，任一子审计出问题都点名。 */
export function worldAudit(): WorldAuditReport {
  const first = collect()
  const second = collect()
  const deterministic = JSON.stringify(first) === JSON.stringify(second)
  return {
    ok: first.problems.length === 0 && deterministic,
    problems: first.problems,
    checked: first.checked,
    deterministic,
    parts: first.parts,
  }
}

/**
 * 可注入的分项体检：用来自证「前缀汇总 + 静默失败也不漏」这两条契约。
 * 未提供的分项视为跳过；提供了但 ok=false 的必须报出，哪怕问题清单是空的。
 */
export interface WorldPartReport {
  ok: boolean
  problems?: readonly string[]
  mismatch?: readonly string[]
  checked?: number
  bandCount?: number
}

export interface WorldPartInput {
  landmarks?: WorldPartReport
  census?: WorldPartReport
  coastline?: WorldPartReport
  underworld?: WorldPartReport
  trade?: WorldPartReport
  atlas?: WorldPartReport
}

export interface WorldPartAudit {
  ok: boolean
  problems: string[]
  parts: WorldAuditParts
}

export function auditWorldParts(input: WorldPartInput | null | undefined): WorldPartAudit {
  if (!input || typeof input !== 'object') {
    return {
      ok: false,
      problems: ['输入非法'],
      parts: {
        landmarks: 0, census: false, coastline: false,
        underworld: false, trade: false, atlas: false,
      },
    }
  }
  const problems: string[] = []
  const note = (prefix: string, part: WorldPartReport | undefined): boolean => {
    if (!part) return true
    if (part.ok === false && (!part.problems || part.problems.length === 0)
      && (!part.mismatch || part.mismatch.length === 0)) problems.push(`${prefix}:未通过`)
    for (const p of part.problems ?? []) problems.push(`${prefix}:${p}`)
    for (const p of part.mismatch ?? []) problems.push(`${prefix}:${p}`)
    return part.ok !== false
  }
  const landmarks = note('地标', input.landmarks)
  const census = note('普查', input.census)
  const coastline = note('海岸', input.coastline)
  const underworld = note('幽墟', input.underworld)
  const trade = note('商路', input.trade)
  const atlas = note('图志', input.atlas)
  return {
    ok: problems.length === 0,
    problems,
    parts: {
      landmarks: input.landmarks?.checked ?? 0,
      census, coastline, underworld, trade, atlas,
    },
  }
}

/**
 * 跨域连通图：陆路驿站、海路港口、幽墟层级各成一张图，端点与边全部取自
 * 既有表。不合并命名空间（幽墟层加 uw: 前缀），避免同名 id 误连。
 */
interface GraphFacts {
  nodes: number
  edges: number
  components: number
  largest: number
  isolated: string[]
}

function collectGraph(): GraphFacts {
  const parent = new Map<string, string>()
  const find = (x: string): string => {
    let root = x
    while (parent.get(root) !== undefined && parent.get(root) !== root) {
      root = parent.get(root)!
    }
    let cur = x
    while (parent.get(cur) !== undefined && parent.get(cur) !== root) {
      const next = parent.get(cur)!
      parent.set(cur, root)
      cur = next
    }
    if (!parent.has(root)) parent.set(root, root)
    return root
  }
  const union = (a: string, b: string): void => {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent.set(ra, rb)
  }
  for (const r of TRADE_ROUTES) union(r.from, r.to)
  for (const g of SEAL_GATES) union(`uw:${g.from}`, `uw:${g.to}`)
  for (const l of LAYERS) find(`uw:${l.index}`)
  const groups = new Map<string, string[]>()
  for (const node of parent.keys()) {
    const root = find(node)
    const group = groups.get(root) ?? []
    group.push(node)
    groups.set(root, group)
  }
  const sizes = [...groups.values()].map((g) => g.length)
  return {
    nodes: parent.size,
    edges: TRADE_ROUTES.length + SEAL_GATES.length,
    components: groups.size,
    largest: sizes.length > 0 ? Math.max(...sizes) : 0,
    isolated: [...groups.values()].filter((g) => g.length === 1).map((g) => g[0]),
  }
}

export interface WorldConnectivity extends GraphFacts {
  deterministic: boolean
}

/** 两次独立建图逐字相等才算确定。 */
export function worldConnectivity(): WorldConnectivity {
  const first = collectGraph()
  const second = collectGraph()
  return {
    ...first,
    deterministic: JSON.stringify(first) === JSON.stringify(second),
  }
}

/** 体检摘要文案：状态、检查项数、问题条数（最多列三条），坏报告给空串。 */
export function worldAuditText(report: WorldAuditReport | null | undefined): string {
  if (!report || typeof report !== 'object' || !report.parts
    || !Array.isArray(report.problems)) return ''
  const status = report.ok && report.problems.length === 0 ? '通过' : '未通过'
  const detail = report.problems.length > 0
    ? `（${report.problems.slice(0, 3).join('；')}）` : ''
  return `全域体检：${status} · 检查 ${report.checked} 项 · 问题 ${report.problems.length} 条${detail}`
}

export interface WorldAuditLegendRow {
  key: keyof WorldAuditParts | string
  label: string
  ok: boolean
  color: number
}

const WORLD_AUDIT_LEGEND = [
  { key: 'landmarks', label: '地标几何', color: 0x4a7c3f },
  { key: 'census', label: '人口普查', color: 0x3f7c86 },
  { key: 'coastline', label: '海岸港口', color: 0x6b9ac4 },
  { key: 'underworld', label: '幽墟层级', color: 0x7d3b8c },
  { key: 'trade', label: '商队路网', color: 0xc9a227 },
  { key: 'atlas', label: '图志汇总', color: 0x9c3b3b },
] as const

/** 图例六项，状态取报告的分项字段；每次返回新数组。 */
export function worldAuditLegend(
  report: WorldAuditReport | null | undefined,
): WorldAuditLegendRow[] {
  if (!report || typeof report !== 'object' || !report.parts) return []
  return WORLD_AUDIT_LEGEND.map((row) => {
    const value = report.parts[row.key as keyof WorldAuditParts]
    return {
      ...row,
      // 地标那一项是计数（>0 算通过），其余是布尔标记
      ok: typeof value === 'number' ? value > 0 : value === true,
    }
  })
}

/**
 * R5 元审计：把全域报告与连通图再交叉验一遍，确保「报告说通过」与
 * 「图确实连通、文案确实可读」彼此不打架。可注入坏报告/坏图自证。
 */
export interface WorldSelfAuditInput {
  report?: WorldAuditReport
  graph?: WorldConnectivity
}

export interface WorldSelfAudit {
  ok: boolean
  problems: string[]
  checked: number
  deterministic: boolean
}

export function worldSelfAuditData(
  input: WorldSelfAuditInput | null | undefined,
): WorldSelfAudit {
  if (!input || typeof input !== 'object') {
    return { ok: false, problems: ['输入非法'], checked: 0, deterministic: false }
  }
  const problems: string[] = []
  const report = input.report ?? worldAudit()
  const graph = input.graph ?? worldConnectivity()
  if (!report || !report.ok || !report.deterministic || report.problems.length > 0) {
    problems.push('体检报告未通过')
  }
  if (report) {
    for (const p of report.problems) problems.push(`体检:${p}`)
    if (!Number.isFinite(report.checked) || report.checked <= 0) problems.push('体检计数非法')
    if (worldAuditText(report).length === 0) problems.push('文案异常')
  } else {
    problems.push('体检报告缺失')
  }
  if (!graph || !graph.deterministic || graph.components !== 3 || graph.isolated.length > 0) {
    problems.push('连通图异常')
  }
  if (graph) for (const id of graph.isolated) problems.push(`图:${id} 孤立`)
  return {
    ok: problems.length === 0,
    problems,
    checked: (report?.checked ?? 0) + (graph?.nodes ?? 0),
    deterministic: !!report?.deterministic && !!graph?.deterministic,
  }
}

/** 两次独立自检逐字相等才算确定。 */
export function worldSelfAudit(): WorldSelfAudit {
  const first = worldSelfAuditData({ report: worldAudit(), graph: worldConnectivity() })
  const second = worldSelfAuditData({ report: worldAudit(), graph: worldConnectivity() })
  return {
    ...first,
    deterministic: first.deterministic
      && JSON.stringify(first) === JSON.stringify(second),
  }
}
