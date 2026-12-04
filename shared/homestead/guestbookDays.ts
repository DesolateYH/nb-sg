/**
 * 留言板按日分组（纯派生，留言板页面把同一天的留言收在一个小标题下）。
 *
 * 只取 guestbookView 的合法展示副本，按日序号分组，组按日序号降序（最新在前），
 * 组内保持留言原序。每组附上 guestNoteAgeLabel 给的日龄。
 * 返回的都是新对象，不改动入参。不进协议、不进存档。
 * 计划调用方：留言板页面的分组列表。
 */
import { guestNoteAgeLabel } from './guestNoteAge'
import { guestbookView, type GuestNote } from './guestbook'

export interface GuestDayGroup {
  day: number
  age: string
  notes: GuestNote[]
}

export function guestbookDayGroups(book: GuestNote[] | null | undefined, today: number): GuestDayGroup[] {
  const byDay = new Map<number, GuestNote[]>()
  for (const n of guestbookView(book)) {
    const bucket = byDay.get(n.day)
    if (bucket === undefined) byDay.set(n.day, [n])
    else bucket.push(n)
  }
  return [...byDay.keys()]
    .sort((a, b) => b - a)
    .map((day) => ({ day, age: guestNoteAgeLabel(day, today), notes: byDay.get(day) ?? [] }))
}
