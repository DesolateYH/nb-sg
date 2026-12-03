/**
 * 徽记简称（纯派生，列表与小标题里放不下整枚徽记时用）。
 *
 * 两个字：底色 + 形状，例如「朱盾」。非法帮会名给空串。
 * 不进协议、不进存档。
 */
import { emblemOf } from './guildEmblem'

export function emblemLabel(guildName: string): string {
  const e = emblemOf(guildName)
  return e === null ? '' : `${e.color}${e.shape}`
}
