/**
 * 留言板单行文案（纯派生，留言板每条留言的一行展示）。
 *
 * 拼装 guestNoteAgeLabel 的日龄与留言者名字、正文：「名字（日龄）：正文」。
 * 日龄为空时省掉括号；名字为空或非字符串用「访客」；正文非字符串按空串。
 * 非对象的留言给空串。不进协议、不进存档。计划调用方：留言板行渲染。
 */
import { guestNoteAgeLabel } from './guestNoteAge'
import type { GuestNote } from './guestbook'

export function guestNoteLine(note: GuestNote | null | undefined, today: number): string {
  if (typeof note !== 'object' || note === null) return ''
  const name = typeof note.name === 'string' && note.name.length > 0 ? note.name : '访客'
  const text = typeof note.text === 'string' ? note.text : ''
  const age = guestNoteAgeLabel(note.day, today)
  return age === '' ? `${name}：${text}` : `${name}（${age}）：${text}`
}
