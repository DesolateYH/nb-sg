import { describe, it, expect } from 'vitest'
import { runScript, TEST_MS } from './helpers/spawnScript'

/** measure-msg-gap.mjs 是定失活期限的唯一数值依据，跑的人会顺手试各种参数。 */
const SCRIPT = 'scripts/measure-msg-gap.mjs'

describe('measure-msg-gap.mjs 的参数边界', () => {
  it.each(['0', 'abc', '1,', '-2', '1.5'])('--players=%s 时干净报错退出，不在 bots[0] 上抛 TypeError', async (v) => {
    const { status, out } = await runScript(SCRIPT, [`--players=${v}`, '--seconds=1'])
    expect(status, out).toBe(1)
    expect(out).not.toContain('TypeError')
    expect(out).toMatch(/players/)
  }, TEST_MS)

  it('--players 含负数时干净报错退出，不建出负数的 bot 组', async () => {
    const { status, out } = await runScript(SCRIPT, ['--players=1,-1', '--seconds=1'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/--players/)
    expect(out).not.toContain('TypeError')
  }, TEST_MS)

  it.each(['abc', '0', '-1'])('--seconds=%s 非法时干净报错退出，不说 NaNs', async (v) => {
    const { status, out } = await runScript(SCRIPT, [`--seconds=${v}`, '--players=1'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/seconds/)
    expect(out).not.toMatch(/NaN/)
  }, TEST_MS)
})
