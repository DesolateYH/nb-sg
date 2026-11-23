import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'

/**
 * measure-route.mjs 量真实服务端路线，--repeat 写错时单配置分支一圈都不跑，
 * laps 是空的，却照常走到结尾打印「测量完成，无失败项」并 exit 0 —— 零次测量
 * 冒充成功。要的是先校验 REPEAT 并干净报错退出。
 */
async function run(args: string[]): Promise<{ status: number | null; out: string }> {
  return await new Promise((resolve, reject) => {
    // 这里用仓库本地的 tsx 而非 `npx tsx`：后者在本机 npm exec 会卡住不返回
    const child = spawn('./node_modules/.bin/tsx', ['scripts/measure-route.mjs', ...args],
      { cwd: process.cwd() })
    let out = ''
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d: string) => { out += d })
    child.stderr.on('data', (d: string) => { out += d })
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      reject(new Error(`script timed out: ${out}`))
    }, 45_000)
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, out }) })
  })
}

describe('measure-route.mjs 的参数边界', () => {
  it.each(['0', 'abc'])('--repeat %s 时干净报错退出，不空跑一圈却说「无失败项」', async (v) => {
    const { status, out } = await run(['--repeat', v, '--only', 'jianshi:12:solo'])
    expect(status, out).toBe(1)
    expect(out).not.toContain('无失败项')
    expect(out).toMatch(/repeat/)
  }, 60_000)
})
