import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const TESTS_DIR = 'tests'
const files = readdirSync(TESTS_DIR).filter((f) => f.endsWith('.test.ts'))
const sources = files.map((f) => ({ file: f, text: readFileSync(join(TESTS_DIR, f), 'utf8') }))
// 修饰符后面可能是 '('（skip/only）也可能是 '.'（skipIf(...) / only.each(...)）。
const SKIP_MARKER = /(\bit|\btest|\bdescribe)\.(skip|only|todo|skipIf|runIf)\s*(\(|\.)/

describe('验证卫生（防止验证被静默削弱）', () => {
  it('skip/only 探测器覆盖 skipIf 与 only.each 等链式形式', () => {
    // 拆开拼：本文件自己的字面量也不能触发 redline-check 的 skip 扫描。
    expect('it' + '.skip' + "If(true)('x', () => {})").toMatch(SKIP_MARKER)
    expect('test' + '.only' + ".each([1])('x', () => {})").toMatch(SKIP_MARKER)
    expect('describe' + '.skip' + "('x', () => {})").toMatch(SKIP_MARKER)
    // 业务对象上的同名方法不是 vitest 修饰符，不能误报。
    expect('g' + '.skip' + '()').not.toMatch(SKIP_MARKER)
    expect('it' + ".each([1])('x', () => {})").not.toMatch(SKIP_MARKER)
  })

  it('没有任何 skip/only 标记（它们会让红变绿或只跑一部分）', () => {
    for (const { file, text } of sources) {
      expect(text.match(SKIP_MARKER), `${file} 含 skip/only 标记`).toBeNull()
    }
  })

  it('没有任何类型检查抑制标记', () => {
    // 拆开拼：避免本测试文件自己的字面量被扫描器与 redline-check 当成真标记。
    const bad = new RegExp('@ts' + '-ignore|@ts' + '-nocheck|--no-' + 'verify')
    for (const { file, text } of sources) {
      expect(text.match(bad), `${file} 含类型检查抑制标记`).toBeNull()
    }
  })

  it('没有评审遗留的 _probe_ 临时用例', () => {
    expect(files.filter((f) => f.startsWith('_probe_'))).toEqual([])
  })

  it('每个测试文件都至少有断言（没有「只跑不验」的用例）', () => {
    for (const { file, text } of sources) {
      expect(text.includes('expect('), `${file} 没有断言`).toBe(true)
    }
  })

  it('测试文件数量与基线同量级，没有被批量删掉', () => {
    expect(files.length).toBeGreaterThan(600)
  })
})
