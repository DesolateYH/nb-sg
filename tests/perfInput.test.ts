import { describe, it, expect } from 'vitest'
import { runScript, TEST_MS } from './helpers/spawnScript'

/** perf.mjs 的数值参数写错要在开头就说人话退出，别量出一堆 NaN 还让回归门假 FAIL。 */
const SCRIPT = 'scripts/perf.mjs'

describe('perf.mjs 的参数边界', () => {
  it.each([
    ['sec', 'abc'],
    ['bots', 'abc'],
    ['tick-min', 'abc'],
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
    const { status, out } = await runScript(SCRIPT,
      ['--no-browser', '--build', 'off', '--sec', '1', '--bots', '1'])
    expect(status, out).toBe(0)
    expect(out).toMatch(/机器人已进房/)
  }, TEST_MS)
})
