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
