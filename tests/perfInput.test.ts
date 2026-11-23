import { describe, it, expect } from 'vitest'
import { runScript, TEST_MS } from './helpers/spawnScript'

/** perf.mjs 的数值参数写错要在开头就说人话退出，别量出一堆 NaN 还让回归门假 FAIL。 */
const SCRIPT = 'scripts/perf.mjs'

describe('perf.mjs 的参数边界', () => {
  it.each([
    ['sec', 'abc'],
    ['bots', 'abc'],
    ['tick-min', 'abc'],
    ['frame-p95-max', 'abc'],
    ['block-max', 'abc'],
    ['kb-max', 'abc'],
    ['gap-p95-max', 'abc'],
  ])('--%s=%s 时干净报错退出，不量出 NaN', async (name, value) => {
    const { status, out } = await runScript(SCRIPT, ['--no-browser', '--build', 'off', `--${name}`, value])
    expect(status, out).toBe(1)
    expect(out, out).toMatch(/参数错误/)
    expect(out, out).not.toMatch(/NaN/)
  }, TEST_MS)

  it('--sec=0 时干净报错退出，不量出 0 秒窗口的假指标', async () => {
    const { status, out } = await runScript(SCRIPT, ['--no-browser', '--build', 'off', '--sec', '0'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/--sec/)
  }, TEST_MS)

  it('合法参数能跑通（回归门不是永远 exit 1 的假门）', async () => {
    // 阈值放宽：happy path 只证明脚本能 exit 0，不让它受并发机器的性能抖动影响。
    const { status, out } = await runScript(SCRIPT, [
      '--no-browser', '--build', 'off', '--sec', '1', '--bots', '1',
      '--tick-min', '0', '--frame-p95-max', '99999',
      '--block-max', '999999', '--kb-max', '999999', '--gap-p95-max', '999999',
    ])
    expect(status, out).toBe(0)
    expect(out).toMatch(/机器人已进房/)
  }, TEST_MS)
})

describe('perf.mjs 的无值数值开关', () => {
  it.each(['bots', 'sec', 'kb-max'])('--%s 不给值时干净报错，不把 true 当成 1', async (name) => {
    // 不能重复给同一个 flag：arg() 取第一个命中，会把这里的无值开关盖掉。
    const args = ['--no-browser', '--build', 'off', `--${name}`]
    if (name !== 'sec') args.push('--sec', '1')
    const { status, out } = await runScript(SCRIPT, args)
    expect(status, out).toBe(1)
    expect(out).toMatch(new RegExp(`--${name}`))
    expect(out).not.toMatch(/机器人已进房/)
  }, TEST_MS)
})
