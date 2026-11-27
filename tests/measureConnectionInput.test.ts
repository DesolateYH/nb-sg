import { describe, it, expect } from 'vitest'
import { runScript, TEST_MS } from './helpers/spawnScript'
import { expectCleanFailure } from './helpers/cleanFailure'

/** measure-connection.mjs 的数值参数写错要在启动服务端前说人话退出。 */
const SCRIPT = 'scripts/measure-connection.mjs'
const BASE = ['--sec', '1', '--bots', '1']

describe('measure-connection.mjs 的参数边界', () => {
  it.each([
    ['stall', '0'],
    ['stall', 'abc'],
    ['bots', '0'],
    ['sec', '-1'],
  ])('--%s=%s 时干净报错退出，不把 NaN 指标污染成假结果', async (name, value) => {
    const r = await runScript(SCRIPT, [`--${name}`, value, ...BASE])
    expectCleanFailure(r, `--${name}`)
    expect(r.status, r.out).toBe(1)
    expect(r.out, r.out).toMatch(/必须是正整数/)
    expect(r.out, r.out).not.toMatch(/NaN/)
    expect(r.out, r.out).not.toMatch(/at async|node:internal/)
  }, TEST_MS)

  it('合法参数能跑通，不是永远 exit 1 的假门', async () => {
    const { status, out } = await runScript(SCRIPT, [...BASE, '--stall', '1'])
    expect(status, out).toBe(0)
    expect(out).toMatch(/合法最大消息/)
    // bots=1 时「其余人」为 0 人：旧代码 0/0 在这里印 NaN 却仍 exit 0。
    expect(out, out).not.toMatch(/NaN|Infinity|undefined/i)
  }, TEST_MS)

  it('--flag=value 写法的 --bots=1 真的生效，不是静默回退默认 20', async () => {
    const { status, out } = await runScript(SCRIPT, ['--sec=1', '--bots=1', '--stall=1'])
    expect(status, out).toBe(0)
    expect(out, out).toMatch(/1 人在房、窗口 1s/)
    expect(out, out).toMatch(/参数 --bots=1 --sec=1 --stall=1/)
  }, TEST_MS)
})
