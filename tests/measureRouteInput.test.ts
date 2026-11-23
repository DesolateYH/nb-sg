import { describe, it, expect } from 'vitest'
import { runScript, TEST_MS } from './helpers/spawnScript'

/** measure-route.mjs 的数值参数写错要以可读报错退出，别打印「×NaN」还报成功。 */
const SCRIPT = 'scripts/measure-route.mjs'

describe('measure-route.mjs 的参数边界', () => {
  it('--repeat 非法时干净报错退出，不打印 ×NaN', async () => {
    const { status, out } = await runScript(SCRIPT, ['--repeat', 'abc', '--only', 'jianshi:12:solo'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/repeat/)
    expect(out).not.toMatch(/×NaN/)
  }, TEST_MS)

  it('--only 的等级非法时干净报错退出，不跑出 NaN 经验', async () => {
    const { status, out } = await runScript(SCRIPT, ['--only', 'jianshi:abc:solo'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/only/)
    expect(out).not.toMatch(/NaN/)
  }, TEST_MS)

  it.each(['jianshi:12:squad', 'foo:12:solo'])('--only=%s 模式/职业非法时干净报错', async (only) => {
    const { status, out } = await runScript(SCRIPT, ['--only', only])
    expect(status, out).toBe(1)
    expect(out).toMatch(/only/)
    expect(out).not.toMatch(/NaN/)
  }, TEST_MS)

  it.each(['0', '-1', '1.5'])('--repeat=%s 时干净报错退出，不跑出空结果假成功', async (v) => {
    const { status, out } = await runScript(SCRIPT, ['--repeat', v, '--only', 'jianshi:12:solo'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/--repeat/)
  }, TEST_MS)

  it.each(['jianshi:0:solo', 'jianshi:12:'])('--only=%s 等级/模式缺失时干净报错', async (only) => {
    const { status, out } = await runScript(SCRIPT, ['--only', only])
    expect(status, out).toBe(1)
    expect(out).toMatch(/only/)
  }, TEST_MS)
})
