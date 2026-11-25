/**
 * 全域气候不变量审计 —— 把 W11 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：气候是九域共用的表现读数，坏 tick / 未知域 / 强度越界
 * 都不会抛错，只会静默给出「看着合理」的天气。这份报告每次都真跑各层入口并
 * 交叉核对既有世界表，任一行红就说明气候链路已不自洽。tick 与域可注入：
 * 喂坏值必须报红，审计器自己也能被证伪，不是一句 `return {ok:true}` 的装饰。
 *
 * 纯派生：所有场景只用本地新对象，不改共享气候表，不进协议、不进存档。
 */
import {
  ALL_PROVINCES, PROVINCE_SIZE, GREATER_W, worldAt, provinceContentCounts,
} from './worldBounds'
import { WEATHER_IDS } from '../weather'
import {
  climateOf, worldWeatherAt, weatherFrontAt, weatherAtWorld,
  worldWeatherWindow, FRONT_PERIOD_TICKS, WORLD_WEATHER_SLOTS,
} from './worldWeather'
import {
  worldWeatherZones, worldWeatherSeason,
} from './worldWeatherIntegration'
import {
  weatherLabel, weatherStrengthText, weatherLegendRows, worldWeatherHeadline, weatherFrontMark,
} from './worldWeatherView'
import { seasonAt } from './season'

export interface WorldWeatherAuditInput {
  /** 应当能产生有效天气读数与文案的 tick */
  tick: number
  /** 应当能产生有效天气读数的域 */
  province: string
}

export interface WorldWeatherAuditRow {
  name: string
  ok: boolean
  detail: string
}

export interface WorldWeatherAuditReport {
  ok: boolean
  rows: WorldWeatherAuditRow[]
  failures: string[]
}

function realInput(): WorldWeatherAuditInput {
  return { tick: 946, province: 'donglai' }
}

export function worldWeatherAudit(
  input: WorldWeatherAuditInput = realInput(),
): WorldWeatherAuditReport {
  const rows: WorldWeatherAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const { tick, province } = input

  const climates = ALL_PROVINCES.map((id) => climateOf(id))
  add('nine-climates',
    climates.every((c) => c !== null)
      && new Set(climates.map((c) => c!.name)).size === ALL_PROVINCES.length
      && climateOf('toString') === null,
    `count=${climates.filter(Boolean).length}`)

  add('cycle-shape',
    climates.every((c) => !!c && c.cycle.length === WORLD_WEATHER_SLOTS
      && Object.isFrozen(c.cycle) && c.cycle.every((w) => WEATHER_IDS.includes(w))),
    `slots=${WORLD_WEATHER_SLOTS}`)

  const w = worldWeatherAt(province, tick)
  add('weather-bounds',
    !!w && WEATHER_IDS.includes(w.id) && w.strength >= 0 && w.strength <= 1,
    `id=${w?.id} strength=${w?.strength}`)

  const f0 = weatherFrontAt(0)
  const fq = weatherFrontAt(FRONT_PERIOD_TICKS / 4)
  const f1 = weatherFrontAt(FRONT_PERIOD_TICKS)
  add('front-monotonic',
    !!f0 && !!fq && !!f1 && fq.x > f0.x && f1.id === 'front-1'
      && f0.x === 0 && weatherFrontAt(NaN) === null,
    `x0=${f0?.x} xq=${fq?.x} id1=${f1?.id}`)

  const huge = Number.MAX_SAFE_INTEGER + 1
  add('bad-tick-guard',
    worldWeatherAt(ALL_PROVINCES[0], NaN) === null
      && worldWeatherAt(ALL_PROVINCES[0], -1) === null
      && worldWeatherAt(ALL_PROVINCES[0], huge) === null
      && weatherFrontAt(huge) === null
      && weatherAtWorld(GREATER_W / 2, GREATER_W / 2, NaN) === null,
    'NaN/-1/huge rejected')

  const zones = worldWeatherZones(tick)
  const front = weatherFrontAt(tick)
  // 中心点可能落在锋面带内：那时分区天气按设计覆盖为锋面天气，
  // 不能拿未覆盖的底天气去比，否则会把正确行为误报成不一致。
  const inconsistent = zones.filter((z) => {
    const base = worldWeatherAt(z.province, tick)
    const covered = !!front && front.weather !== 'clear' && front.strength > 0
      && Math.abs(z.center.x - front.x) <= front.width
    return covered
      ? z.weather?.id !== front!.weather || z.weather?.province !== z.province
      : z.weather?.id !== base?.id || z.weather?.strength !== base?.strength
  })
  add('world-consistency',
    zones.length === ALL_PROVINCES.length && inconsistent.length === 0,
    `zones=${zones.length} inconsistent=${inconsistent.map((z) => z.province).join(',')}`)

  const census = provinceContentCounts()
  const misaligned = zones.filter((z, i) => {
    const center = worldAt(z.province, PROVINCE_SIZE / 2, PROVINCE_SIZE / 2)
    return !z.weather || z.landmarks !== census[i].landmarks
      || z.waystations !== census[i].waystations || z.towns !== census[i].towns
      || !center || z.center.x !== center.x || z.center.y !== center.y
  })
  add('integration-align',
    zones.length === census.length && misaligned.length === 0,
    `rows=${zones.length} misaligned=${misaligned.map((z) => z.province).join(',')}`)

  const season = worldWeatherSeason(tick)
  const counts = season?.counts
  add('season-sum',
    !!season && !!counts
      && counts.clear + counts.rain + counts.fog + counts.dust === ALL_PROVINCES.length
      && season.season === seasonAt(tick).id && season.text.includes(season.name),
    `season=${season?.season} text=${season?.text ?? ''}`)

  const legend = weatherLegendRows(tick)
  const headline = worldWeatherHeadline(tick)
  add('view-safe',
    legend.length === ALL_PROVINCES.length
      && legend.every((r) => r.label.length > 0 && r.weatherText.length > 0
        && !r.label.includes('NaN') && !r.label.includes('undefined')
        && !r.weatherText.includes('NaN'))
      && headline.length > 0,
    `rows=${legend.length} headline=${headline}`)

  add('finite-guards',
    weatherLabel('toString') === '' && weatherStrengthText(NaN) === '无'
      && worldWeatherWindow('nope', 0, 360).length === 0
      && weatherFrontMark(NaN) === null,
    'unknown id / bad strength / bad tick refused')

  const snap = (): string => JSON.stringify({
    weather: worldWeatherAt(province, tick),
    zones: worldWeatherZones(tick).length,
    season: worldWeatherSeason(tick)?.season ?? '',
    headline: worldWeatherHeadline(tick),
  })
  add('determinism', snap() === snap(), 'two identical snapshots')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
