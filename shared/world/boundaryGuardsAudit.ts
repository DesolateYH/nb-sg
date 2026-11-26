/**
 * 全域守门不变量审计 —— 把 W21 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：守门全是静默 null / 回退，一次查询看不出坏坐标 / 坏 tick /
 * 坏域是否真的被挡住。这份报告每次都真跑各层入口并交叉核对既有锚点，
 * 任一行红就说明守门失效。坐标 / tick / 域可注入：喂坏值必须报红。
 * 纯派生：场景只用本地对象，不写回任何世界表，不进协议、不进存档。
 */
import {
  worldPointOf, safeWorldPoint, safeLocalPoint, safeWorldAt, safeProvinceAt,
  safeAltitudeAt, safeWorldWeatherAt, clampLocal, edgeCategory,
} from './boundaryGuards'
import {
  guardedLandmarks, guardedWaystations, guardedPasses, boundaryGuardSummary,
} from './boundaryGuardsIntegration'
import {
  guardedPointText, guardedAnchorRows, boundaryGuardHeadline,
} from './boundaryGuardsView'
import { PROVINCE_SIZE } from './worldBounds'

export interface BoundaryAuditInput {
  x: number
  y: number
  tick: number
  id: string
}

export interface BoundaryAuditRow { name: string; ok: boolean; detail: string }
export interface BoundaryAuditReport { ok: boolean; rows: BoundaryAuditRow[]; failures: string[] }

function realInput(): BoundaryAuditInput {
  return { x: 4800, y: 4800, tick: 946, id: 'zhongzhou' }
}

export function boundaryGuardsAudit(
  input: BoundaryAuditInput = realInput(),
): BoundaryAuditReport {
  const rows: BoundaryAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const { x, y, tick, id } = input

  const point = worldPointOf({ x, y })
  const safe = safeWorldPoint(x, y)
  add('point-guard', !!point && !!safe && point.x === safe.x && point.y === safe.y,
    `point=${point?.x},${point?.y} safe=${safe?.x},${safe?.y}`)

  const local = safeWorldAt(id, 100, 100)
  const altitude = safeAltitudeAt(id, 100, 100)
  const localPoint = safeLocalPoint(100, 100)
  add('local-guard', !!local && altitude !== null && !!localPoint
    && Number.isFinite(altitude),
  `id=${id} x=${local?.x} alt=${altitude}`)

  const weather = safeWorldWeatherAt(x, y, tick)
  add('weather-guard', !!weather && Number.isFinite(weather.strength),
    `id=${weather?.id} strength=${weather?.strength}`)

  add('edge-classify',
    edgeCategory(4800, 4800) === 'inside' && edgeCategory(0, 0) === 'edge'
      && edgeCategory(1e308, 0) === 'outside' && edgeCategory(NaN, 0) === 'invalid',
    'four categories')

  const lm = guardedLandmarks()
  const ws = guardedWaystations()
  const ps = guardedPasses()
  const summary = boundaryGuardSummary(tick)
  add('integration',
    lm.rows.length > 0 && ws.rows.length > 0 && ps.rows.length > 0
      && lm.skipped === 0 && ws.skipped === 0 && ps.skipped === 0
      && !!summary && summary.landmarks === lm.rows.length
      && summary.waystations === ws.rows.length && summary.passes === ps.rows.length,
    `landmarks=${lm.rows.length} waystations=${ws.rows.length} passes=${ps.rows.length}`)

  const pointText = guardedPointText(x, y)
  const headline = boundaryGuardHeadline(tick)
  add('view-safe',
    pointText.length > 0 && !pointText.includes('NaN') && headline.length > 0,
    `point=${pointText} headline=${headline}`)

  const hostile: Record<string, unknown> = { y: 1 }
  Object.defineProperty(hostile, 'x', { enumerable: true, get() { throw new Error('bad x') } })
  add('hostile-guard',
    worldPointOf(hostile) === null
      && worldPointOf(Object.create({ x: 1, y: 2 })) === null
      && safeProvinceAt(NaN, 0) === null,
    'throwing getter / prototype chain refused')

  add('extreme-guard',
    safeWorldPoint(1e308, 0) === null
      && safeWorldAt('zhongzhou', 1e308, 0) === null
      && safeProvinceAt(1e308, 0) === null
      && clampLocal(1e308, -1e308)?.lx === PROVINCE_SIZE,
    'extreme finite coordinates clamped or refused')

  const snap = (): string => JSON.stringify({
    point: worldPointOf({ x, y }),
    weather: safeWorldWeatherAt(x, y, tick),
    headline: boundaryGuardHeadline(tick),
  })
  add('determinism', snap() === snap(), 'two identical snapshots')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
