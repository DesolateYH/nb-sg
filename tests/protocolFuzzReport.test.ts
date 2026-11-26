import { describe, it, expect } from 'vitest'
import {
  fuzzCategoryLabel,
  fuzzCategoryRow,
  fuzzCategoryRows,
  fuzzCheckVerdict,
  fuzzSummaryVerdict,
  fuzzReportTitle,
  fuzzReportLines,
} from '../shared/protocolFuzzReport'
import {
  FUZZ_CATEGORIES,
  runFuzzSuite,
  type CheckResult,
  type FuzzSummary,
} from '../shared/protocolFuzzGen'

/** 畸形报文 fuzz 结果的派生呈现层：只拼装已有计数/判决，不改生成器与协议。 */
describe('protocolFuzzReport — fuzz 结果的纯派生报表', () => {
  it('五类畸形沿用生成器术语，未知/原型链键返回空串', () => {
    expect(fuzzCategoryLabel('bad-type')).toBe('错误类型')
    expect(fuzzCategoryLabel('proto-key')).toBe('原型链键')
    expect(fuzzCategoryLabel('oversize')).toBe('超界/NaN 数值')
    expect(fuzzCategoryLabel('truncated')).toBe('截断 JSON')
    expect(fuzzCategoryLabel('wrong-shape')).toBe('错误消息形状')
    for (const k of ['toString', 'constructor', '__proto__', 'unknown', '']) {
      expect(fuzzCategoryLabel(k)).toBe('')
    }
    expect(fuzzCategoryLabel(null)).toBe('')
  })

  it('类别行拼成「类别：N 帧」，坏计数给占位符，未知类别不成行', () => {
    expect(fuzzCategoryRow('proto-key', 7)).toEqual({
      category: 'proto-key', label: '原型链键', count: '7', text: '原型链键：7 帧',
    })
    expect(fuzzCategoryRow('bad-type', NaN)?.text).toBe('错误类型：— 帧')
    expect(fuzzCategoryRow('bad-type', -1)?.count).toBe('—')
    expect(fuzzCategoryRow('nope', 3)).toBeNull()
  })

  it('五行按 FUZZ_CATEGORIES 顺序现算，计数来自 summary，坏 summary 返回空行', () => {
    const sum = runFuzzSuite(20261126, 100)
    const rows = fuzzCategoryRows(sum)
    expect(rows.map((r) => r.category)).toEqual([...FUZZ_CATEGORIES])
    for (let i = 0; i < FUZZ_CATEGORIES.length; i++) {
      expect(rows[i]!.count).toBe(String(sum.categories[FUZZ_CATEGORIES[i]!]))
    }
    expect(rows.reduce((a, r) => a + Number(r.count), 0)).toBe(sum.total)
    expect(fuzzCategoryRows(null as unknown as FuzzSummary)).toEqual([])
  })

  it('单帧判决区分干净/抛异常/结果脏/期望拒帧却放行', () => {
    const base = {
      id: 'x', category: 'bad-type', threw: false,
      accepted: false, safe: true, unexpectedAccept: false,
    } as CheckResult
    expect(fuzzCheckVerdict(base)).toBe('干净')
    expect(fuzzCheckVerdict({ ...base, threw: true, safe: false })).toBe('异常：解析抛异常')
    expect(fuzzCheckVerdict({ ...base, safe: false })).toBe('异常：结果形状脏')
    expect(fuzzCheckVerdict({ ...base, accepted: true, unexpectedAccept: true })).toBe('异常：期望拒帧却放行')
    expect(fuzzCheckVerdict(null as unknown as CheckResult)).toBe('')
  })

  it('整批判决：全拒为干净，有违例则报出数量与抛异常数', () => {
    const sum = runFuzzSuite(314159, 60)
    expect(sum.violations).toEqual([])
    expect(fuzzSummaryVerdict(sum)).toBe('干净：全帧拒收、无异常、无脏结果')
    const dirty: FuzzSummary = {
      ...sum,
      throws: 2,
      violations: [
        { id: 'bad-type-0', category: 'bad-type', threw: true, accepted: false, safe: false, unexpectedAccept: false },
        { id: 'oversize-3', category: 'oversize', threw: false, accepted: true, safe: true, unexpectedAccept: true },
      ],
    }
    expect(fuzzSummaryVerdict(dirty)).toBe('异常：2 个违例（其中抛异常 2）')
    expect(fuzzSummaryVerdict(null as unknown as FuzzSummary)).toBe('')
  })

  it('报表标题与整行文本：seed/总数带占位符，逐条违例可读', () => {
    const sum = runFuzzSuite(7, 50)
    expect(fuzzReportTitle(sum)).toBe('=== 畸形报文 fuzz（seed 7、50 帧）===')
    expect(fuzzReportTitle({ ...sum, seed: NaN, total: -1 }))
      .toBe('=== 畸形报文 fuzz（seed —、— 帧）===')
    const lines = fuzzReportLines(sum)
    expect(lines[0]).toBe(fuzzReportTitle(sum))
    expect(lines).toHaveLength(1 + 5 + 1)
    expect(lines[1]).toBe('错误类型：10 帧')
    expect(lines[6]).toBe('干净：全帧拒收、无异常、无脏结果')

    const dirty: FuzzSummary = {
      ...sum,
      throws: 1,
      violations: [
        { id: 'truncated-2', category: 'truncated', threw: true, accepted: false, safe: false, unexpectedAccept: false },
      ],
    }
    expect(fuzzReportLines(dirty).slice(-1)[0]).toBe('  truncated-2：异常：解析抛异常')
  })
})
