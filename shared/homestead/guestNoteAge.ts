/**
 * 留言日龄文案（纯派生，留言板每条留言旁边的「今日 / 昨日 / N 日前」）。
 *
 * 留言只存日序号（GuestNote.day），两端用同一个当前日序号现算即得同一句文案。
 * 日序号必须是安全整数；未来日期、非法输入一律给空串，不伪造日龄。
 * 不进协议、不进存档。计划调用方：留言板行渲染（guestbookPage 的每一条）。
 */

const isDay = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v)

export function guestNoteAgeLabel(noteDay: number, today: number): string {
  if (!isDay(noteDay) || !isDay(today)) return ''
  const ago = today - noteDay
  if (ago < 0) return ''
  if (ago === 0) return '今日'
  if (ago === 1) return '昨日'
  return `${ago} 日前`
}
