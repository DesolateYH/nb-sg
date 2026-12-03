/**
 * 开帮天数（纯派生，帮会名片的「开帮第几天」）。
 *
 * 开帮当天算第 1 天，之后逐日加一。开帮日在今天之后或日序号非法给空串。
 * 不进协议、不进存档。
 */
export function guildAgeText(foundedDay: number, today: number): string {
  if (!Number.isSafeInteger(foundedDay) || !Number.isSafeInteger(today)) return ''
  if (foundedDay > today) return ''
  return `开帮第 ${today - foundedDay + 1} 天`
}
