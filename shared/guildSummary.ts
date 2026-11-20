/**
 * 帮会名片 / 摘要文案（纯数据，全新帮会玩法的社交通道）。
 *
 * 把已有的帮会派生值（等级称号、资金、成员、公告）拼成人物页/聊天里那一行
 * 读数，与 `shared/socialSummary.ts` 的「称号 · 声望」同一套用法：
 * 纯函数、两端可共用、不进协议、不进存档。
 */
import { guildLevelTitle, memberCapacity } from './guildGrowth'
import { rosterSummary, type GuildMember } from './guildRoster'
import { normalizeAnnouncement } from './guildAnnouncement'

export interface GuildSummaryData {
  name: string
  level: number
  funds: number
  announcement: string
  members: GuildMember[] | null
}

/** 净化输入。level 保留原始数值（NaN 也原样留着），让 memberCapacity 自己退化到 0 */
function clean(g: GuildSummaryData | null): GuildSummaryData {
  const src = (g && typeof g === 'object') ? g : null
  return {
    name: src && typeof src.name === 'string' ? src.name : '',
    level: src && typeof src.level === 'number' ? src.level : 1,
    funds: src && typeof src.funds === 'number' && Number.isFinite(src.funds) && src.funds > 0
      ? Math.floor(src.funds) : 0,
    announcement: src ? normalizeAnnouncement(src.announcement) : '',
    members: src && Array.isArray(src.members) ? src.members : [],
  }
}

/** 「Lv.N 称号」。坏等级退化 1 级，正无穷满级 */
export function guildLevelText(level: number): string {
  if (level === Infinity) return 'Lv.5 传奇'
  const l = Number.isSafeInteger(level) && level >= 1 ? level : 1
  return `Lv.${l} ${guildLevelTitle(l)}`
}

/** 「已用/容量 人」。非法容量给 0，成员表坏值给 0 人 */
export function memberCountText(members: GuildMember[] | null, capacity: number): string {
  const used = Array.isArray(members) ? rosterSummary(members).total : 0
  const cap = Number.isSafeInteger(capacity) && capacity >= 0 ? capacity : 0
  return `${used}/${cap} 人`
}

/** 一行摘要：帮名 · 等级称号 · 人数 · 资金 */
export function guildSummaryLine(g: GuildSummaryData | null): string {
  const d = clean(g)
  const name = d.name.length > 0 ? d.name : '无名帮会'
  return `${name} · ${guildLevelText(d.level)} · ${memberCountText(d.members, memberCapacity(d.level))} · 资金 ${d.funds}`
}

/** 帮会页三行详情：帮名等级、人数资金、净化后的公告 */
export function guildDetailLines(g: GuildSummaryData | null): string[] {
  const d = clean(g)
  const name = d.name.length > 0 ? d.name : '无名帮会'
  return [
    `${name} · ${guildLevelText(d.level)}`,
    `${memberCountText(d.members, memberCapacity(d.level))} · 资金 ${d.funds}`,
    d.announcement.length > 0 ? `公告：${d.announcement}` : '公告：暂无帮会公告',
  ]
}

/** 未加入帮会时的占位文案 */
export function guildEmptyText(): string {
  return '尚未加入帮会，创建或加入一个吧'
}
