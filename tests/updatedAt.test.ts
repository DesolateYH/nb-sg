import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { formatUpdatedAt } from '../client/ui/updatedAt'

describe('formatUpdatedAt：入场页「最后更新」时间文案', () => {
  it('本地时区的 YYYY-MM-DD HH:mm', () => {
    const ms = new Date(2026, 11, 3, 16, 5).getTime()
    expect(formatUpdatedAt(ms)).toBe('2026-12-03 16:05')
  })

  it('个位数的月、日、时、分补零', () => {
    const ms = new Date(2026, 0, 2, 3, 4).getTime()
    expect(formatUpdatedAt(ms)).toBe('2026-01-02 03:04')
  })

  it('非有限数 / 0 / 负数返回 null（整行隐藏）', () => {
    expect(formatUpdatedAt(NaN)).toBeNull()
    expect(formatUpdatedAt(Infinity)).toBeNull()
    expect(formatUpdatedAt(-Infinity)).toBeNull()
    expect(formatUpdatedAt(0)).toBeNull()
    expect(formatUpdatedAt(-1)).toBeNull()
  })

  it('非数字类型返回 null，不抛错', () => {
    expect(formatUpdatedAt(undefined)).toBeNull()
    expect(formatUpdatedAt(null)).toBeNull()
    expect(formatUpdatedAt('1767225600000')).toBeNull()
    expect(formatUpdatedAt({})).toBeNull()
  })

  it('超出 Date 可表示范围的有限数返回 null', () => {
    expect(formatUpdatedAt(1e16)).toBeNull()
  })
})

describe('入场页页脚接线', () => {
  const html = readFileSync(
    fileURLToPath(new URL('../client/index.html', import.meta.url)),
    'utf8',
  )

  it('index.html 的入场表单里有 #updated-at 占位，默认 hidden', () => {
    expect(html).toMatch(/<p id="updated-at"[^>]*\bhidden\b[^>]*><\/p>/)
  })
})
