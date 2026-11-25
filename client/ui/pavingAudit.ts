/**
 * 石铺不变量审计 —— 把 G11 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：曲线、撒点、文案三层各自都「不抛错」，坏步数 / 坏中心 /
 * 坏数量只会静默产出空数组或 NaN 文案。这份报告每次都真跑三层入口并交叉核对，
 * 任一行红就说明链路已不自洽。参数可注入：喂坏值必须报红，审计器自己也能被证伪。
 * 纯派生：所有场景只用本地新对象，不进协议、不进存档。
 */
import { CENTER_X, CENTER_Y } from '../../shared/constants'
import { pavingRadiusAt, pavingOutline } from '../render/pavingCurve'
import { pavingStones } from '../render/pavingScatter'
import { pavingRadiusText, pavingOutlineStats, pavingStoneText, pavingLegendText } from './pavingGuide'

export interface PavingAuditInput {
  steps: number
  cx: number
  cy: number
  stoneCount: number
  seed: number
}

export interface PavingAuditRow { name: string; ok: boolean; detail: string }
export interface PavingAuditReport { ok: boolean; rows: PavingAuditRow[]; failures: string[] }

function realInput(): PavingAuditInput {
  return { steps: 40, cx: CENTER_X, cy: CENTER_Y, stoneCount: 110, seed: 7 }
}

function makeRng(seed: number): () => number {
  let s = (Number.isFinite(seed) ? seed : 0) >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function pavingAudit(input: PavingAuditInput = realInput()): PavingAuditReport {
  const rows: PavingAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const { steps, cx, cy, stoneCount, seed } = input

  const r0 = pavingRadiusAt(0)
  add('radius-formula',
    r0 === 208 + Math.sin(1.4) * 26 + Math.sin(-0.5) * 14
      && r0 > 160 && r0 < 260,
    `r0=${r0}`)

  const huge = [1e308, Number.MAX_VALUE, -1e308].map((a) => pavingRadiusAt(a))
  add('overflow-guard', huge.every((r) => r === 208 && Number.isFinite(r)),
    `huge=${huge.join(',')}`)

  const outline = pavingOutline(steps, cx, cy)
  const radii = outline.map((p) => Math.hypot(p.x - cx, p.y - cy))
  add('outline-shape',
    outline.length === steps && outline.length > 0
      && outline.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
      && radii.every((r) => Number.isFinite(r) && r > 0 && r < 300),
    `count=${outline.length} wanted=${steps}`)

  add('outline-guard',
    pavingOutline(0, cx, cy).length === 0
      && pavingOutline(2, cx, cy).length === 0
      && pavingOutline(NaN, cx, cy).length === 0
      && pavingOutline(steps, NaN, cy).length === 0
      && pavingOutline(steps, cx, Infinity).length === 0,
    'bad steps/center refused')

  const stones = pavingStones(stoneCount, makeRng(seed), cx, cy)
  const offsets = stones.map((p) => Math.hypot(p.x - cx, p.y - cy))
  add('scatter-seed',
    stones.length === stoneCount && stones.length > 0
      && stones.every((p) => [p.x, p.y, p.w, p.alpha].every(Number.isFinite))
      && offsets.every((d) => Number.isFinite(d) && d < 260)
      && JSON.stringify(stones) === JSON.stringify(pavingStones(stoneCount, makeRng(seed), cx, cy)),
    `count=${stones.length} wanted=${stoneCount}`)

  add('scatter-guard',
    pavingStones(-1, makeRng(seed), cx, cy).length === 0
      && pavingStones(1.5, makeRng(seed), cx, cy).length === 0
      && pavingStones(1001, makeRng(seed), cx, cy).length === 0
      && pavingStones(5, null as any, cx, cy).length === 0
      && pavingStones(5, makeRng(seed), NaN, cy).length === 0,
    'bad count/rng/center refused')

  const stats = pavingOutlineStats(steps, cx, cy)
  const legend = pavingLegendText(stones)
  add('view-safe',
    outline.length > 0 && stones.length > 0
      && stats.count === outline.length
      && pavingRadiusText(0).length > 0
      && pavingStoneText(stones[0]).length > 0
      && legend.length > 0 && !legend.includes('NaN'),
    `stats=${stats.count} legend=${legend}`)

  const maxR = radii.length > 0 ? Math.max(...radii) : 0
  add('integration-align',
    outline.length > 0 && stones.length > 0 && maxR > 0
      && offsets.every((d) => d <= maxR + 1),
    `maxR=${maxR.toFixed(2)} maxOffset=${offsets.length ? Math.max(...offsets).toFixed(2) : 'n/a'}`)

  const snap = (): string => JSON.stringify({
    r: pavingRadiusAt(0),
    outline: pavingOutline(steps, cx, cy).length,
    stones: pavingStones(stoneCount, makeRng(seed), cx, cy),
    legend: pavingLegendText(pavingStones(stoneCount, makeRng(seed), cx, cy)),
  })
  add('determinism', snap() === snap(), 'two identical snapshots')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
