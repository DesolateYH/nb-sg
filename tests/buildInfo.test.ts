import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  BUILD_AT_UNKNOWN, buildStampLine, buildStampRow, formatBuildAt,
} from '../client/ui/buildInfo'

/** 期望值用和实现同一套 Date 方法现算：本机时区不同也要两边一致。 */
function localStamp(iso: string): string {
  const d = new Date(iso)
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
    + ` ${p(d.getHours())}:${p(d.getMinutes())}`
}

const ISO = '2026-12-02T14:33:00.000Z'

describe('buildInfo — 界面上的版本构建时刻', () => {
  it('ISO 时刻排成 YYYY-MM-DD HH:MM（按浏览者本地时区）', () => {
    expect(formatBuildAt(ISO)).toBe(localStamp(ISO))
    expect(formatBuildAt(ISO)).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)
  })

  it('接受 toISOString 的其余形状：缺毫秒、缺时区、带偏移', () => {
    expect(formatBuildAt('2026-12-02T14:33')).toBe(localStamp('2026-12-02T14:33'))
    expect(formatBuildAt('2026-12-02T14:33:00.123+08:00'))
      .toBe(localStamp('2026-12-02T14:33:00.123+08:00'))
    expect(formatBuildAt('2026-12-02T14:33:00Z')).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)
  })

  it('没注入 / 坏输入一律给可读的「未知」，不抛、不留空', () => {
    const bad: unknown[] = [
      undefined, null, '', '   ', 'not a date', '2026-13-45T99:99Z',
      // 纯日期不带时分：Date 拿它当 UTC 午夜，换个时区日期就挪一天 —— 见 ISO_STAMP
      '2026-12-02',
      42, NaN, Infinity, {}, [], true,
    ]
    for (const b of bad) expect(formatBuildAt(b), String(b)).toBe(BUILD_AT_UNKNOWN)
    expect(buildStampLine(undefined)).toContain('未知')
  })

  it('坏输入不被原样回显，塞不进标签', () => {
    expect(formatBuildAt('<img src=x onerror=alert(1)>')).toBe(BUILD_AT_UNKNOWN)
    expect(formatBuildAt('"><script>alert(1)</script>')).toBe(BUILD_AT_UNKNOWN)
    expect(buildStampLine('<svg onload=1>')).toContain('未知')
  })

  it('两处文案各就各位：入场页整行、设置页一行', () => {
    expect(buildStampLine(ISO)).toBe(`版本构建于 ${localStamp(ISO)}`)
    const row = buildStampRow(ISO)
    expect(row).toContain('class="k">版本<')
    expect(row).toContain('v stamp')
    expect(row).toContain(localStamp(ISO))
    expect(buildStampRow(undefined)).toContain(BUILD_AT_UNKNOWN)
  })

  /**
   * 测试环境没有 vite 的 define，模块照常要能导入并跑完 —— 这条防的是
   * 裸引用 `__BUILD_AT__`（ReferenceError），不是防逻辑。
   */
  it('没注入 define 时模块照常可用，返回非空而不是抛', () => {
    expect(() => buildStampLine()).not.toThrow()
    expect(() => buildStampRow()).not.toThrow()
    expect(buildStampLine()).toBeTruthy()
  })

  /**
   * 接线审计：三处都是「这份产物到底是不是刚部署上来的」能被看见的必要条件，
   * 少任何一处都会静默退化成永远显示「未知」。
   */
  it('vite 构建期注入 __BUILD_AT__（否则界面恒为「未知」）', () => {
    const cfg = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8')
    expect(cfg).toMatch(/define:\s*\{[^}]*__BUILD_AT__/)
    expect(cfg).toContain('process.env.BUILD_AT')
  })

  it('Menu 设置页挂上了这一行', () => {
    const src = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')
    expect(src).toContain('buildStampRow()')
  })

  it('入场页有承载它的元素与样式', () => {
    const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
    expect(html).toMatch(/<p id="build-stamp"><\/p>/)
    expect(html).toMatch(/#build-stamp\s*\{/)
    expect(html).toMatch(/#menu-body \.row \.v\.stamp/)
  })

  it('main.ts 把整行文案写进入场页', () => {
    const src = readFileSync(new URL('../client/main.ts', import.meta.url), 'utf8')
    expect(src).toContain("getElementById('build-stamp')")
    expect(src).toContain('buildStampLine()')
  })
})
