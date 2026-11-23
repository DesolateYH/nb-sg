/**
 * 帮会公告（纯数据，全新帮会玩法的客户端表现层）。
 *
 * 复用现有聊天通道的净化规则 `sanitizeChat`（控制字符 / bidirectional /
 * 空白折叠都走同一套），两端可共用；不进协议、不进存档。
 * ⚠ 公告长度上限是 demo 自创——官方无帮会公告长度考据。
 */
import { sanitizeChat } from './protocol'

/** 公告最多 60 字，比聊天的 100 字短，逼出一句看得完的话。⚠ demo 自创 */
export const ANNOUNCEMENT_MAX_LEN = 60

/** 截断到上限，并丢掉恰好落在 cut 边界的孤立高位代理项，避免画成替换字符 */
function truncate(s: string): string {
  if (s.length <= ANNOUNCEMENT_MAX_LEN) return s
  const cut = s.slice(0, ANNOUNCEMENT_MAX_LEN)
  return /[\uD800-\uDBFF]$/.test(cut) ? cut.slice(0, -1) : cut
}

/** 净化并截断公告文本。非字符串输入给空串 */
export function normalizeAnnouncement(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return truncate(sanitizeChat(raw))
}

export interface AnnouncementCheck {
  ok: boolean
  text: string
  reason: string
}

/** 编辑校验：先权限再内容，失败给玩家可读原因 */
export function announcementCheck(raw: unknown, canEdit: boolean): AnnouncementCheck {
  if (!canEdit) return { ok: false, text: '', reason: '无权限修改帮会公告' }
  const text = normalizeAnnouncement(raw)
  if (text.length === 0) return { ok: false, text: '', reason: '公告内容不能为空' }
  return { ok: true, text, reason: '' }
}

/** 公告展示文案：无权改提示权限，空公告给占位文案 */
export function announcementText(raw: unknown, canEdit: boolean): string {
  if (!canEdit) return '无权限修改帮会公告'
  const text = normalizeAnnouncement(raw)
  return text.length > 0 ? text : '暂无帮会公告'
}

export interface AnnouncementPreview {
  text: string
  length: number
  limit: number
  truncated: boolean
}

/** 编辑框预览：给净化后的文本、字数、上限与是否发生了截断 */
export function announcementPreview(raw: unknown): AnnouncementPreview {
  const clean = typeof raw === 'string' ? sanitizeChat(raw) : ''
  const text = truncate(clean)
  return {
    text,
    length: text.length,
    limit: ANNOUNCEMENT_MAX_LEN,
    truncated: clean.length > text.length,
  }
}
