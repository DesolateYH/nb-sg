/**
 * 各大周期的一览表：昼夜 / 天气 / 节日 / 阵营 / 稀有精英 / 世界首领。
 */
import { DAY_LENGTH_S } from '../constants'
import { WORLD_BOSS } from '../worldBoss'
import { RARE_ELITE_CYCLE_S } from '../rareElite'
import { CONTEST } from '../factionContest'
import { FESTIVAL } from '../festival'
import { WEATHER_SPELL_S } from '../weather'

export function cycleGuide(): Array<{ name: string; seconds: number }> {
  return [
    { name: '昼夜', seconds: DAY_LENGTH_S },
    { name: '天气', seconds: WEATHER_SPELL_S },
    { name: '节日槽位', seconds: FESTIVAL.slotS },
    { name: '阵营轮换', seconds: CONTEST.cycleS },
    { name: '稀有精英', seconds: RARE_ELITE_CYCLE_S },
    { name: '世界首领', seconds: WORLD_BOSS.cycleS },
  ].filter((r) => Number.isFinite(r.seconds) && r.seconds > 0)
}
