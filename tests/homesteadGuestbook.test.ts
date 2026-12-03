import { describe, expect, it } from 'vitest'
import {
  GUESTBOOK_MAX,
  GUESTBOOK_TEXT_MAX,
  guestbookView,
  postNote,
  type GuestNote,
} from '../shared/homestead/guestbook'

const note = (visitorId: string, text: string, day: number, name = visitorId): GuestNote => ({
  visitorId,
  name,
  text,
  day,
})

describe('homesteadGuestbook 家园留言板', () => {
  it('新留言放最前（newest-first），入参不被修改', () => {
    const a: GuestNote[] = [note('p1', '好景致', 1)]
    const b = postNote(a, note('p2', '来过了', 2))
    expect(b.map((n) => n.visitorId)).toEqual(['p2', 'p1'])
    expect(a).toHaveLength(1)
  })

  it('文本经 sanitizeChat 净化：去控制符与双向符，折叠空白', () => {
    const b = postNote(null, note('p1', '  你好‮\u0007  世界\n\t ', 1))
    expect(b[0].text).toBe('你好 世界')
  })

  it('超长文本截到 GUESTBOOK_TEXT_MAX 个码点，不切断 emoji 代理对', () => {
    const long = '字'.repeat(GUESTBOOK_TEXT_MAX - 1) + '😀😀'
    const b = postNote(null, note('p1', long, 1))
    const out = Array.from(b[0].text)
    expect(out.length).toBe(GUESTBOOK_TEXT_MAX)
    expect(out[out.length - 1]).toBe('😀')
    expect(b[0].text).not.toMatch(/[\uD800-\uDBFF]$/)
  })

  it('空文本、非法日序号、空访客 id 一律拒收，原样返回', () => {
    const base: GuestNote[] = [note('p1', '在', 1)]
    expect(postNote(base, note('p2', '   ', 2))).toEqual(base)
    expect(postNote(base, note('p2', 'x', 1.5))).toEqual(base)
    expect(postNote(base, note('', 'x', 2))).toEqual(base)
  })

  it('同一访客同一天只保留最后一条（后写替换先写）', () => {
    const b1 = postNote(null, note('p1', '第一句', 5))
    const b2 = postNote(b1, note('p1', '第二句', 5))
    expect(b2).toHaveLength(1)
    expect(b2[0].text).toBe('第二句')
    // 同一访客换一天不替换
    const b3 = postNote(b2, note('p1', '隔天', 6))
    expect(b3.map((n) => n.text)).toEqual(['隔天', '第二句'])
  })

  it('超过 GUESTBOOK_MAX 只保留最新的若干条', () => {
    let book: GuestNote[] = []
    for (let i = 0; i < GUESTBOOK_MAX + 5; i++) {
      book = postNote(book, note(`p${i}`, `t${i}`, 1))
    }
    expect(book).toHaveLength(GUESTBOOK_MAX)
    expect(book[0].visitorId).toBe(`p${GUESTBOOK_MAX + 4}`)
    expect(book[book.length - 1].visitorId).toBe('p5')
  })

  it('guestbookView 对 null 给空数组，并滤掉脏条目', () => {
    expect(guestbookView(null)).toEqual([])
    const dirty = [
      note('p1', '好', 1),
      { visitorId: 'p2', name: 'x', text: '', day: 1 } as GuestNote,
      { visitorId: 'p3', name: 'x', text: 'ok', day: Number.NaN } as GuestNote,
    ]
    expect(guestbookView(dirty).map((n) => n.visitorId)).toEqual(['p1'])
  })
})
