/**
 * 家园留言板（纯数据，全新家园社交玩法）。
 *
 * 访客在主人家园留一句话。规则：newest-first；同一访客同一天只留最后一条；
 * 最多保留 GUESTBOOK_MAX 条。文本先走 sanitizeChat（去控制符/双向符、折叠空白），
 * 再按码点截到 GUESTBOOK_TEXT_MAX，不切断 emoji。不进协议、不进存档。
 * ⚠ 条数与字数上限是 demo 自创。
 */
import { sanitizeChat } from '../protocol'

export interface GuestNote {
  visitorId: string
  name: string
  text: string
  /** 日序号（整数），同一天的留言按访客去重 */
  day: number
}

/** 留言板最多保留几条。⚠ demo 自创 */
export const GUESTBOOK_MAX = 20

/** 单条留言最多几个码点。⚠ demo 自创 */
export const GUESTBOOK_TEXT_MAX = 30

function isStoredNote(n: unknown): n is GuestNote {
  if (typeof n !== 'object' || n === null) return false
  const o = n as Record<string, unknown>
  return (
    typeof o.visitorId === 'string' &&
    o.visitorId.length > 0 &&
    typeof o.text === 'string' &&
    o.text.length > 0 &&
    Number.isSafeInteger(o.day)
  )
}

function cleanText(raw: string): string {
  return Array.from(sanitizeChat(raw)).slice(0, GUESTBOOK_TEXT_MAX).join('')
}

/** 留言板的展示副本：只留合法条目，给调用方的是新对象 */
export function guestbookView(book: GuestNote[] | null | undefined): GuestNote[] {
  if (!Array.isArray(book)) return []
  return book
    .filter(isStoredNote)
    .slice(0, GUESTBOOK_MAX)
    .map((n) => ({
      visitorId: n.visitorId,
      name: typeof n.name === 'string' ? n.name : '',
      text: n.text,
      day: n.day,
    }))
}

/**
 * 写一条留言，返回新的留言板（不修改入参）。
 * 访客 id 为空、日序号非法或净化后文本为空时原样返回。
 */
export function postNote(book: GuestNote[] | null | undefined, input: GuestNote): GuestNote[] {
  const base = guestbookView(book)
  if (typeof input.visitorId !== 'string' || input.visitorId.length === 0) return base
  if (!Number.isSafeInteger(input.day)) return base
  if (typeof input.text !== 'string') return base
  const text = cleanText(input.text)
  if (text.length === 0) return base
  const note: GuestNote = {
    visitorId: input.visitorId,
    name: cleanText(typeof input.name === 'string' ? input.name : ''),
    text,
    day: input.day,
  }
  const kept = base.filter((n) => !(n.visitorId === note.visitorId && n.day === note.day))
  return [note, ...kept].slice(0, GUESTBOOK_MAX)
}
