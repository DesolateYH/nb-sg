/**
 * 帮会名片展示数据（纯派生，把名字、徽记色块、当日口号拼成名片一份数据）。
 *
 * 只拼装既有派生函数的结果：名字用 guildNameForDisplay 截断，徽记用 emblemSwatch，
 * 口号用 guildSloganOfDay。空名或非字符串名没有名片，给 null。
 * 不进协议、不进存档。计划调用方：帮会名片面板（渲染层只读这一份数据）。
 */
import { emblemSwatch } from './guildEmblemSwatch'
import { guildNameForDisplay } from './guildNameClip'
import { guildSloganOfDay } from './guildSloganDaily'

export interface GuildCardView {
  name: string
  shape: string
  color: string
  hex: string
  slogan: string
}

export function guildCardView(guildName: string, dayIndex: number): GuildCardView | null {
  const sw = emblemSwatch(guildName)
  if (sw === null) return null
  return {
    name: guildNameForDisplay(guildName),
    shape: sw.shape,
    color: sw.color,
    hex: sw.hex,
    slogan: guildSloganOfDay(guildName, dayIndex),
  }
}
