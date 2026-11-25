/**
 * 九域势力不变量审计 —— 把 W16 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：势力归属与加成都是静默派生，坏 tick / 未知域 / 越界 holder
 * 不会抛错，只会给出「看着合理」的读数。这份报告每次真跑各层入口并交叉核对，
 * 任一行红就说明链路已不自洽。tick 与域可注入：喂坏值必须报红，审计器自己也能
 * 被证伪，不是一句 `return {ok:true}` 的装饰。
 *
 * 纯派生：所有场景只用本地新对象，不进协议、不进存档。
 */
import { TICK_RATE } from '../constants'
import {
  ALL_PROVINCES, neighborProvinces, provinceContentCounts,
} from './worldBounds'
import {
  territoryFactionOf, territoryClaims, territoryHoldAt, territoryBonusAt,
  territoryDisputes, TERRITORY_PERIOD_TICKS,
} from './factionTerritory'
import {
  factionTerritoryAtlas, factionHoldCensus,
} from './factionTerritoryIntegration'
import {
  factionBannerText, factionLegendRows, factionHoldHeadline,
} from './factionTerritoryView'

export interface FactionAuditInput {
  /** 应当能产生有效归属/加成的 tick */
  tick: number
  /** 应当能查到势力的域 */
  province: string
}

export interface FactionAuditRow { name: string; ok: boolean; detail: string }
export interface FactionAuditReport { ok: boolean; rows: FactionAuditRow[]; failures: string[] }

function realInput(): FactionAuditInput {
  return { tick: 946, province: 'zhongzhou' }
}

export function factionTerritoryAudit(
  input: FactionAuditInput = realInput(),
): FactionAuditReport {
  const rows: FactionAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const { tick, province } = input

  const factions = ALL_PROVINCES.map((id) => territoryFactionOf(id))
  add('nine-factions',
    factions.every((f) => !!f && f.name.length > 0 && Number.isInteger(f.color))
      && new Set(factions.map((f) => f!.name)).size === ALL_PROVINCES.length
      && territoryFactionOf('toString') === null,
    `count=${factions.filter(Boolean).length}`)

  const claims = territoryClaims()
  const badClaims = claims.filter((c) => !Number.isInteger(c.power) || c.power <= 0
    || !Array.isArray(c.neighbors)
    || c.neighbors.some((n) => !(neighborProvinces(n) ?? []).includes(c.province)))
  add('claim-shape',
    claims.length === ALL_PROVINCES.length && badClaims.length === 0,
    `rows=${claims.length} bad=${badClaims.length}`)

  const hold = territoryHoldAt(province, tick)
  const candidates = territoryFactionOf(province)
    ? [province as typeof ALL_PROVINCES[number], ...(neighborProvinces(province) ?? [])]
    : []
  add('hold-bounded',
    !!hold && candidates.includes(hold.holder)
      && hold.remainS > 0 && hold.remainS <= TERRITORY_PERIOD_TICKS / TICK_RATE,
    `holder=${hold?.holder} remain=${hold?.remainS}`)

  const bonus = territoryBonusAt(province, tick)
  add('bonus-integer',
    !!bonus && Number.isInteger(bonus.expPerMille) && Number.isInteger(bonus.dmgPerMille)
      && bonus.expPerMille >= 0 && bonus.expPerMille <= 120
      && bonus.dmgPerMille === Math.floor(bonus.expPerMille / 2),
    `exp=${bonus?.expPerMille} dmg=${bonus?.dmgPerMille}`)

  const disputes = territoryDisputes(tick)
  const seen = new Set<string>()
  const badPairs = disputes.filter((d) => {
    const key = [d.a, d.b].sort().join('|')
    const bad = !(neighborProvinces(d.a) ?? []).includes(d.b) || d.aHolder === d.bHolder
      || !Number.isInteger(d.tension) || d.tension < 0 || seen.has(key)
    seen.add(key)
    return bad
  })
  add('dispute-pairs',
    disputes.length > 0 && badPairs.length === 0,
    `rows=${disputes.length} bad=${badPairs.length}`)

  const atlas = factionTerritoryAtlas(tick)
  const census = provinceContentCounts()
  add('integration-align',
    atlas.length === ALL_PROVINCES.length
      && atlas.every((r, i) => r.landmarks === census[i].landmarks
        && r.waystations === census[i].waystations && r.towns === census[i].towns
        && r.expPerMille === territoryBonusAt(r.province, tick)?.expPerMille),
    `rows=${atlas.length}`)

  const legend = factionLegendRows(tick)
  const headline = factionHoldHeadline(tick)
  add('view-safe',
    legend.length === ALL_PROVINCES.length
      && legend.every((r) => r.banner.length > 0 && !r.banner.includes('NaN'))
      && headline.includes('九域归属') && !!factionHoldCensus(tick),
    `rows=${legend.length} headline=${headline}`)

  const huge = Number.MAX_SAFE_INTEGER + 1
  add('bad-input-guard',
    territoryHoldAt('zhongzhou', NaN) === null
      && territoryHoldAt('zhongzhou', huge) === null
      && territoryFactionOf('toString') === null
      && territoryDisputes(NaN).length === 0
      && factionTerritoryAtlas(NaN).length === 0,
    'NaN/huge tick and prototype key refused')

  const snap = (): string => JSON.stringify({
    hold: territoryHoldAt(province, tick),
    bonus: territoryBonusAt(province, tick),
    atlas: factionTerritoryAtlas(tick).length,
    headline: factionHoldHeadline(tick),
  })
  add('determinism', snap() === snap(), 'two identical snapshots')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
