import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import {
  snapRow, renderSnapRow, connectionSectionTitle,
} from '../shared/connectionReport'

/** 连接压测报表的展示层：只拼装已有读数，不改数值语义。 */
describe('connectionReport 报表文案', () => {
  it('达标读数给出标称、带符号偏差和判定', () => {
    expect(snapRow('每客户端快照条数', 20)).toEqual({
      label: '每客户端快照条数',
      rate: '20.0 条/s',
      deviation: '0.0%',
      verdict: '达标',
    })
    expect(snapRow('其余人快照', 22)).toMatchObject({ deviation: '+10.0%', verdict: '达标' })
    expect(snapRow('其余人快照', 10)).toMatchObject({ deviation: '-50.0%', verdict: '偏低' })
    expect(snapRow('其余人快照', 30)).toMatchObject({ deviation: '+50.0%', verdict: '偏高' })
  })

  it('坏读数整行显示占位符，不把缺失写成 0 条/s', () => {
    expect(snapRow('其余人快照', NaN)).toEqual({
      label: '其余人快照',
      rate: '— 条/s',
      deviation: '—',
      verdict: '未测到',
    })
  })

  it('渲染成一行可读报表，标签与读数都来自传入数据', () => {
    expect(renderSnapRow(snapRow('每客户端快照条数', 18)))
      .toBe('每客户端快照条数：18.0 条/s（标称 20，偏差 -10.0%，达标）')
    expect(renderSnapRow(snapRow('X', Infinity)))
      .toBe('X：— 条/s（标称 20，偏差 —，未测到）')
  })

  it('章节标题带实测人数与窗口，坏读数也不印 NaN', () => {
    expect(connectionSectionTitle(2, 1)).toBe('=== 2. 每客户端快照速率（2 人在房、窗口 1s）===')
    expect(connectionSectionTitle(0, 3)).toBe('=== 2. 每客户端快照速率（0 人在房、窗口 3s）===')
    expect(connectionSectionTitle(NaN, NaN)).toBe('=== 2. 每客户端快照速率（— 人在房、窗口 —s）===')
  })
})

/** 静态审计：脚本必须真的用展示层，不能只在家单测里正确。 */
describe('measure-connection.mjs 接入 connectionReport', () => {
  const raw = readFileSync(new URL('../scripts/measure-connection.mjs', import.meta.url), 'utf8')
  const src = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')

  it('从 connectionReport 导入并渲染两处快照读数', () => {
    expect(raw).toMatch(/from '\.\.\/shared\/connectionReport\.ts'/)
    expect(src).toMatch(/\brenderSnapRow\(snapRow\(/)
    expect(src.match(/renderSnapRow\(snapRow\(/g)?.length).toBe(2)
    expect(src).toMatch(/\bconnectionSectionTitle\(/)
  })

  it('不再手写快照行的标称/偏差拼接', () => {
    expect(src).not.toMatch(/偏差 \$\{rateDeviationPct/)
    expect(src).not.toMatch(/条\/s（标称 \$\{NOMINAL_SNAP_HZ\}/)
  })
})
