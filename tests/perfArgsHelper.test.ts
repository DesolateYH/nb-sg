import { describe, it, expect } from 'vitest'
import { parsePerfArgs } from '../scripts/lib/perfArgs.mjs'

describe('parsePerfArgs 参数归一化', () => {
  it('不传参数时给出与 perf.mjs 一致的默认值', () => {
    expect(parsePerfArgs([])).toEqual({
      bots: 7,
      seconds: 20,
      browser: true,
      build: true,
      tickHzMin: 19.4,
      frameP95Max: 40,
      blockMax: 200,
      kbMax: 10,
      gapP95Max: 150,
      profile: false,
      swiftshader: false,
      remote: null,
    })
  })

  it('数值开关解析成数字，布尔开关解析成布尔', () => {
    const o = parsePerfArgs([
      '--bots', '15', '--sec', '30',
      '--no-browser', '--build', 'off', '--profile', '--swiftshader',
    ])
    expect(o.bots).toBe(15)
    expect(o.seconds).toBe(30)
    expect(o.browser).toBe(false)
    expect(o.build).toBe(false)
    expect(o.profile).toBe(true)
    expect(o.swiftshader).toBe(true)
  })

  it('数值开关不给值时得到 NaN，不把 true 当成 1', () => {
    const o = parsePerfArgs(['--sec'])
    expect(Number.isNaN(o.seconds)).toBe(true)
    expect(Number.isNaN(parsePerfArgs(['--bots']).bots)).toBe(true)
  })

  it('remote 保留原始字符串供后续校验，不给值就是 true', () => {
    expect(parsePerfArgs(['--remote', 'http://x/sg/']).remote).toBe('http://x/sg/')
    expect(parsePerfArgs(['--remote']).remote).toBe(true)
  })

  it('重复开关取第一次出现的值，与脚本原来的 arg() 一致', () => {
    expect(parsePerfArgs(['--build', 'off', '--build', 'on']).build).toBe(false)
    expect(parsePerfArgs(['--sec', '1', '--sec', '2']).seconds).toBe(1)
  })

  it('非数组入参退化成空参数，不抛错', () => {
    expect(parsePerfArgs(null as unknown as string[])).toEqual(parsePerfArgs([]))
    expect(parsePerfArgs('x' as unknown as string[])).toEqual(parsePerfArgs([]))
  })
})
