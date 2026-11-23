import { describe, it, expect } from 'vitest'
import { runScript, KILL_MS, TEST_MS } from './helpers/spawnScript'

const FIX = 'tests/helpers/fixtures'

describe('spawnScript 测试辅助', () => {
  it('用当前 node + --import tsx 起子进程，而不是 npx（去掉冷启/网络解析这一层 flake）', async () => {
    const r = await runScript(`${FIX}/echo.ts`, [])
    expect(r.spec.cmd).toBe(process.execPath)
    expect(r.spec.args.slice(0, 2)).toEqual(['--import', 'tsx'])
    expect(r.spec.args[2]).toBe(`${FIX}/echo.ts`)
  }, 30_000)

  it('分开收 stdout/stderr，并保留退出码（合并的 out 仍可用于旧断言）', async () => {
    const r = await runScript(`${FIX}/echo.ts`, ['--fail', 'hello'])
    expect(r.status).toBe(7)
    expect(r.stdout).toContain('OUT:hello')
    expect(r.stderr).toContain('ERR:boom')
    expect(r.out).toContain('OUT:hello')
    expect(r.out).toContain('ERR:boom')
  }, 30_000)

  it('tsx loader 生效：扩展名缺省的 .ts 相互导入能被解析', async () => {
    const r = await runScript(`${FIX}/importsTs.ts`, [])
    expect(r.status).toBe(0)
    expect(r.out).toContain('TS_LOADER_OK')
  }, 30_000)

  it('kill timer 到点杀掉挂住的子进程并 reject 出可读原因', async () => {
    await expect(runScript(`${FIX}/hang.ts`, [], { killMs: 400 }))
      .rejects.toMatchObject({ message: expect.stringMatching(/timed out after 400ms/) })
  }, 30_000)

  it('kill timer 杀整组进程：继承 stdio 的孙进程不会吊住 close', async () => {
    await expect(runScript(`${FIX}/spawner.ts`, [], { killMs: 12_000 }))
      .rejects.toMatchObject({ message: expect.stringMatching(/timed out after 12000ms/) })
  }, 24_000)

  it('缺失脚本是可诊断的非零退出，而不是静默成功', async () => {
    const r = await runScript(`${FIX}/does-not-exist.ts`, [])
    expect(r.status).not.toBe(0)
    expect(r.out.length).toBeGreaterThan(0)
  }, 30_000)

  it('超时常量给足且用例超时长于 kill timer', () => {
    expect(KILL_MS).toBeGreaterThanOrEqual(90_000)
    expect(TEST_MS).toBeGreaterThanOrEqual(120_000)
    expect(TEST_MS).toBeGreaterThan(KILL_MS)
  })
})
