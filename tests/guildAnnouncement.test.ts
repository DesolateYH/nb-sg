import { describe, it, expect } from 'vitest'
import {
  ANNOUNCEMENT_MAX_LEN, normalizeAnnouncement, announcementCheck,
  announcementText, announcementPreview,
} from '../shared/guildAnnouncement'

describe('帮会公告（guildAnnouncement）', () => {
  it('公告上限是 demo 自创的正整数且短于聊天上限', () => {
    expect(ANNOUNCEMENT_MAX_LEN).toBe(60)
    expect(ANNOUNCEMENT_MAX_LEN).toBeGreaterThan(0)
  })

  it('复用聊天净化：折叠空白、去首尾空格、剥方向控制与不可见字符', () => {
    expect(normalizeAnnouncement('  欢迎\n\t加入  ')).toBe('欢迎 加入')
    expect(normalizeAnnouncement('abc\u202Edef')).toBe('abcdef')
    expect(normalizeAnnouncement('你\u200B好')).toBe('你好')
  })

  it('按 60 字截断，且不在 emoji 代理项中间切开留半个字符', () => {
    const long = '啊'.repeat(100)
    expect(normalizeAnnouncement(long)).toHaveLength(ANNOUNCEMENT_MAX_LEN)
    const edge = normalizeAnnouncement('啊'.repeat(59) + '😀')
    expect(edge).toHaveLength(59)
    expect(/[\uD800-\uDBFF]$/.test(edge)).toBe(false)
  })

  it('非字符串输入给空串，不抛错', () => {
    expect(normalizeAnnouncement(null)).toBe('')
    expect(normalizeAnnouncement(undefined)).toBe('')
    expect(normalizeAnnouncement(123)).toBe('')
    expect(normalizeAnnouncement({})).toBe('')
    expect(() => normalizeAnnouncement(Symbol('x'))).not.toThrow()
  })

  it('announcementCheck 校验权限与非空，失败给可读原因', () => {
    expect(announcementCheck('今晚八点打帮战', true)).toEqual({ ok: true, text: '今晚八点打帮战', reason: '' })
    expect(announcementCheck('公告', false).ok).toBe(false)
    expect(announcementCheck('公告', false).reason).toContain('权限')
    expect(announcementCheck('   ', true).ok).toBe(false)
    expect(announcementCheck('   ', true).reason).toContain('空')
    expect(() => announcementCheck(null, true)).not.toThrow()
  })

  it('announcementText 没公告时给占位文案，有公告时给净化后的文本', () => {
    expect(announcementText('', true)).toContain('暂无')
    expect(announcementText('   ', true)).toContain('暂无')
    expect(announcementText('  欢迎  ', true)).toBe('欢迎')
    expect(announcementText('欢迎', false)).toContain('权限')
  })

  it('announcementPreview 给文本/长度/上限/是否截断，空输入不抛错', () => {
    const p = announcementPreview('啊'.repeat(100))
    expect(p.text).toHaveLength(ANNOUNCEMENT_MAX_LEN)
    expect(p.length).toBe(ANNOUNCEMENT_MAX_LEN)
    expect(p.limit).toBe(ANNOUNCEMENT_MAX_LEN)
    expect(p.truncated).toBe(true)
    const short = announcementPreview('欢迎')
    expect(short.truncated).toBe(false)
    expect(short.length).toBe(2)
    expect(() => announcementPreview(null)).not.toThrow()
  })
})
