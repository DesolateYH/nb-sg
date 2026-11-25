/**
 * 山脉不变量审计 —— 把 W06 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：山脉是九域共用的海拔读数，脊点越界、山口脱离脊线、
 * 雪线不随纬度变化这类缺陷不会让单次调用抛错，只会静默给出「看着合理」的
 * 海拔。这份报告每次都核对真实的 mountainRanges 数据形状与坐标换算，
 * 任一行红就说明几何已经不自洽。数据可注入：喂坏数据必须报红，
 * 所以审计器自己也能被证伪，不是一句 `return {ok:true}` 的装饰。
 *
 * 纯派生：不写回任何山脉数据，不进协议、不进存档。
 */
import {
  ALL_PROVINCES, PROVINCE_SIZE, provinceCell,
} from './worldBounds'
import {
  altitudeAt, altitudeBandOf, elevationProfile, mountainRangeOf,
  passById, rangeBounds, type MountainRange,
} from './mountainRanges'

export interface MountainAuditInput {
  /** 待核对的九域山脉；缺省取真实模块数据 */
  ranges: readonly MountainRange[]
}

export interface MountainAuditRow {
  name: string
  ok: boolean
  detail: string
}

export interface MountainAuditReport {
  ok: boolean
  rows: MountainAuditRow[]
  failures: string[]
}

function realRanges(): MountainRange[] {
  return ALL_PROVINCES.map((id) => mountainRangeOf(id)!)
}

/** 山口锚点必须落在一个脊点上 —— makeRange 的山口就是从脊点原样取的 */
function onRidge(r: MountainRange, x: number, y: number): boolean {
  return r.ridge.some((p) => Math.abs(p.x - x) <= 1e-6 && Math.abs(p.y - y) <= 1e-6)
}

export function mountainRangesAudit(
  input: MountainAuditInput = { ranges: realRanges() },
): MountainAuditReport {
  const rows: MountainAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const ranges = input.ranges

  const ids = ranges.map((r) => r.id)
  add('nine-ranges',
    ranges.length === ALL_PROVINCES.length
      && new Set(ids).size === ranges.length
      && ids.every((id) => ALL_PROVINCES.includes(id as MountainRange['id'])),
    `count=${ranges.length} unique=${new Set(ids).size}`)

  const names = ranges.map((r) => r.name)
  add('unique-names',
    names.every((n) => typeof n === 'string' && n.length > 0)
      && new Set(names).size === names.length,
    `unique=${new Set(names).size}/${names.length}`)

  const badPoints: string[] = []
  for (const r of ranges) {
    if (!Array.isArray(r.ridge) || r.ridge.length < 3) {
      badPoints.push(`${r.id}:ridge=${Array.isArray(r.ridge) ? r.ridge.length : 'n/a'}`)
      continue
    }
    for (const p of r.ridge) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)
        || !Number.isFinite(p.altitude) || p.altitude < 0
        || p.x < 0 || p.x > PROVINCE_SIZE || p.y < 0 || p.y > PROVINCE_SIZE) {
        badPoints.push(`${r.id}:(${p.x},${p.y},${p.altitude})`)
      }
    }
  }
  add('ridge-shape', badPoints.length === 0,
    badPoints.length ? `bad: ${badPoints.join(',')}` : 'all ridge points finite & in-province')

  const badPasses: string[] = []
  for (const r of ranges) {
    if (!Array.isArray(r.passes) || r.passes.length < 2) {
      badPasses.push(`${r.id}:passes=${Array.isArray(r.passes) ? r.passes.length : 'n/a'}`)
      continue
    }
    for (const p of r.passes) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)
        || !Number.isFinite(p.width) || p.width <= 0 || !onRidge(r, p.x, p.y)) {
        badPasses.push(p.id)
      }
    }
  }
  add('passes-anchored', badPasses.length === 0,
    badPasses.length ? `bad: ${badPasses.join(',')}` : 'all passes anchored on ridge points')

  const badSnow: string[] = []
  for (const r of ranges) {
    const cell = provinceCell(r.id as MountainRange['id'])
    if (!cell || r.snowLine !== 2_200 + cell.row * 200) badSnow.push(`${r.id}:${r.snowLine}`)
  }
  add('snow-by-row', badSnow.length === 0,
    badSnow.length ? `bad: ${badSnow.join(',')}` : 'snowLine rises with latitude band')

  const flatPeak: string[] = []
  for (const r of ranges) {
    if (!Array.isArray(r.ridge) || r.ridge.length < 3) continue
    const mid = Math.floor(r.ridge.length / 2)
    if (!(r.ridge[mid].altitude > r.ridge[0].altitude
      && r.ridge[mid].altitude > r.ridge[r.ridge.length - 1].altitude)) {
      flatPeak.push(r.id)
    }
  }
  add('peak-mid', flatPeak.length === 0,
    flatPeak.length ? `flat: ${flatPeak.join(',')}` : 'mid-ridge is the highest point')

  const badBounds: string[] = []
  for (const r of ranges) {
    const b = rangeBounds(r.id)
    if (!b || r.ridge.some((p) => p.x < b.minX || p.x > b.maxX || p.y < b.minY || p.y > b.maxY)
      || b.minX < 0 || b.minY < 0 || b.maxX > PROVINCE_SIZE || b.maxY > PROVINCE_SIZE) {
      badBounds.push(r.id)
    }
  }
  add('bounds-consistent', badBounds.length === 0,
    badBounds.length ? `bad: ${badBounds.join(',')}` : 'rangeBounds covers every ridge point')

  const finiteOk =
    altitudeAt(ALL_PROVINCES[0], NaN, 0) === null
    && altitudeAt(ALL_PROVINCES[0], 1e308, 0) === null
    && altitudeBandOf('nope', 9_999) === 'foot'
    && altitudeBandOf(ALL_PROVINCES[0], NaN) === 'foot'
    && mountainRangeOf('toString') === null
    && rangeBounds('toString') === null
    && passById(ALL_PROVINCES[0], 'toString') === null
  add('finite-guards', finiteOk, `guards=${finiteOk}`)

  const sample = ranges[0]
  const target = sample?.ridge?.[Math.floor((sample.ridge?.length ?? 1) / 2)]
  const profileA = target ? elevationProfile(sample.id, 0, 0, target.x, target.y, 5) : null
  const profileB = target ? elevationProfile(sample.id, 0, 0, target.x, target.y, 5) : null
  add('deterministic-profile',
    !!profileA && profileA.length === 5 && profileA.every(Number.isFinite)
      && JSON.stringify(profileA) === JSON.stringify(profileB),
    profileA ? `samples=${profileA.length}` : 'no profile')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
