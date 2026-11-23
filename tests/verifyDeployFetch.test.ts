import { describe, it, expect } from 'vitest'
import { runScript } from './helpers/spawnScript'

/** 验证脚本连不上站点时要给可读 FAIL，而不是甩一栈 fetch failed。 */
describe('verify-deploy.mjs 的网络失败收尾', () => {
  it('站点不可达时干净退出并给出 FAIL，不抛裸栈', async () => {
    const { status, out } = await runScript('scripts/verify-deploy.mjs',
      ['http://127.0.0.1:1/'], { killMs: 20_000 })
    expect(status, out).toBe(1)
    expect(out).toMatch(/FAIL|不可达|连不上/)
    expect(out).not.toMatch(/TypeError|at async|node:internal|^\s+at /m)
  }, 40_000)

  it('base 不是 http(s) URL 时可读报错，不甩栈', async () => {
    const { status, out } = await runScript('scripts/verify-deploy.mjs', ['not a url'], { killMs: 20_000 })
    expect(status, out).toBe(1)
    expect(out).toMatch(/base 必须是 http/)
    expect(out).not.toMatch(/at async|TypeError/)
  }, 40_000)
})
