import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import {
  safeDiv, rateText, NOMINAL_SNAP_HZ, rateDeviationPct, rateVerdict,
} from '../shared/connectionRate'

/**
 * measure-connection.mjs 的退化输入守门。
 * 只做一件事：任何「总量 / 份数 / 窗口」的除法在份数或窗口为 0（bots=1 的
 * 「其余人」恰好是 0 个）时都回退有限值，绝不把 NaN / Infinity 印进报表。
 * 正常量级的除法逐位保持原语义，不引入通用求均值的浮点改写。
 */
describe('connectionRate 退化除法守门', () => {
  it('正常除法逐位保持原值', () => {
    expect(safeDiv(100, 2)).toBe(50)
    expect(safeDiv(10, 4)).toBe(2.5)
    expect(safeDiv(-10, 2)).toBe(-5)
    expect(safeDiv(3600, 0.5)).toBe(7200)
  })

  it('份数/窗口为 0 或坏输入时回退 0，不再产出 NaN', () => {
    expect(safeDiv(100, 0)).toBe(0)
    expect(safeDiv(0, 0)).toBe(0)
    expect(safeDiv(100, -1)).toBe(0)
    expect(safeDiv(NaN, 2)).toBe(0)
    expect(safeDiv(100, Infinity)).toBe(0)
    expect(safeDiv(Infinity, 2)).toBe(0)
  })

  it('溢出结果回退 0，可用 fallback 覆盖；坏 fallback 自身也要收住', () => {
    expect(safeDiv(Number.MAX_VALUE, 0.001)).toBe(0)
    expect(safeDiv(Number.MAX_VALUE, 0.001, 1)).toBe(1)
    expect(safeDiv(100, 0, NaN)).toBe(0)
    expect(safeDiv(100, 0, Infinity)).toBe(0)
  })

  it('连续两次除法保留 (总量/人数)/窗口 的逐位结果，不合并成单次除法', () => {
    expect(safeDiv(safeDiv(100, 3), 3)).toBe((100 / 3) / 3)
    expect(safeDiv(safeDiv(100, 3), 3)).not.toBe(100 / 9)
  })

  it('报表文本对非有限读数给占位符，不把 NaN / undefined 印出去', () => {
    expect(rateText(2.6)).toBe('2.6')
    expect(rateText(-1)).toBe('-1.0')
    expect(rateText(NaN)).toBe('—')
    expect(rateText(Infinity)).toBe('—')
    expect(rateText(undefined, 2)).toBe('—')
    expect(rateText(undefined, 2, '?')).toBe('?')
    expect(rateText(NaN, 2, '0.00')).toBe('0.00')
  })
})

/** 与既有数据集成：标称快照频率来自 TICK_RATE，不在脚本里另抄一个 20。 */
describe('connectionRate 与既有数据集成', () => {
  it('标称频率就是权威循环的 TICK_RATE', () => {
    expect(NOMINAL_SNAP_HZ).toBe(20)
  })

  it('偏差百分比按标称频率算，坏输入给 null 而不是伪装成 0', () => {
    expect(rateDeviationPct(20)).toBe(0)
    expect(rateDeviationPct(10)).toBe(-50)
    expect(rateDeviationPct(25)).toBe(25)
    expect(rateDeviationPct(NaN)).toBeNull()
    expect(rateDeviationPct(20, 0)).toBeNull()
  })

  it('判定读数带容差，坏读数明确说未测到', () => {
    expect(rateVerdict(20)).toBe('达标')
    expect(rateVerdict(19)).toBe('达标')
    expect(rateVerdict(10)).toBe('偏低')
    expect(rateVerdict(25)).toBe('偏高')
    expect(rateVerdict(NaN)).toBe('未测到')
    expect(rateVerdict(20, 0)).toBe('未测到')
  })
})

/** 静态审计：脚本必须真的接上守门，不能只在单测里正确。 */
describe('measure-connection.mjs 接入 connectionRate', () => {
  const raw = readFileSync(new URL('../scripts/measure-connection.mjs', import.meta.url), 'utf8')
  // 注释与字符串都不算接线；这里脚本字符串里没有 '//'，剥行/块注释是安全的。
  const src = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')

  it('导入并用于全部易退化的除法', () => {
    expect(raw).toMatch(/from '\.\.\/shared\/connectionRate\.ts'/)
    expect(src).toMatch(/\bsafeDiv\(/)
    expect(src).toMatch(/\brateText\(/)
    // 五个曾产出 NaN / -Infinity 的位置都要走守门。
    expect(src).toMatch(/const avgKb = safeDiv\(/)
    expect(src).toMatch(/const avgSnap = safeDiv\(/)
    expect(src).toMatch(/const maxKb = live\.length \?/)
    expect(src).toMatch(/const grow = safeDiv\(/)
    expect(src).toMatch(/const othersRate = safeDiv\(\s*safeDiv\(/)
    expect(src).toMatch(/\bothers\.length\),\s*win,/)
  })

  it('报表文案交给 connectionReport，不再硬编码「标称 20」', () => {
    expect(src).toMatch(/\brenderSnapRow\(/)
    expect(src).toMatch(/\bsnapRow\(/)
    expect(src).toMatch(/\bconnectionSectionTitle\(/)
    expect(raw).not.toMatch(/标称 20/)
  })

  it('不再有裸除以人数 / 窗口，也不再用空 Math.max 与裸分位下标', () => {
    expect(src).not.toMatch(/\/\s*live\.length/)
    expect(src).not.toMatch(/\/\s*others\.length/)
    expect(src).not.toMatch(/\/\s*win\b/)
    expect(src).not.toMatch(/Math\.max\(\.\.\./)
    expect(src).not.toMatch(/healthy\[\s*Math\.min/)
    expect(src).toMatch(/healthy\.length \?/)
    expect(src).toMatch(/before\.get\(b\)/)
  })
})
