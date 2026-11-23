import { describe, it, expect } from 'vitest'
import { runScript, TEST_MS } from './helpers/spawnScript'

/** shot.mjs 的数值参数写错要在启动浏览器前就说人话退出，别把 NaN 截进图里。 */
const SCRIPT = 'scripts/shot.mjs'

describe('shot.mjs 的参数边界', () => {
  it('--bounty-killed 非法时干净报错退出，不把 NaN 按进悬赏', async () => {
    const { status, out } = await runScript(SCRIPT, ['--bounty', 'zhuyeqing', '--bounty-killed', 'abc'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/bounty-killed/)
    expect(out).not.toMatch(/NaN/)
  }, TEST_MS)

  it('--at 非法时干净报错退出，不把 NaN 坐标摆进快照', async () => {
    const { status, out } = await runScript(SCRIPT, ['--at', 'abc'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/--at/)
    expect(out).not.toMatch(/NaN/)
  }, TEST_MS)

  it('--daytime 非法时干净报错退出，不把 NaN tick 拨进房间', async () => {
    const { status, out } = await runScript(SCRIPT, ['--daytime', 'abc'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/daytime/)
    expect(out).not.toMatch(/NaN/)
  }, TEST_MS)

  it('--aim 非法时干净报错退出，不把 NaN 落点带进技能', async () => {
    const { status, out } = await runScript(SCRIPT, ['--aim', 'abc'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/--aim/)
    expect(out).not.toMatch(/NaN/)
  }, TEST_MS)

  it('参数错误走 stderr，stdout 不带假成功输出', async () => {
    const { status, out, stdout, stderr } = await runScript(SCRIPT, ['--at', 'abc'])
    expect(status).toBe(1)
    expect(stderr).toMatch(/--at/)
    expect(stdout).not.toMatch(/NaN/)
    expect(out).toContain(stderr)
  }, TEST_MS)
})
