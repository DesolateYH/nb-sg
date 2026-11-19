import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'

/** measure-route.mjs 的 --repeat 写错要以可读报错退出，别打印「×NaN」还报成功。 */
async function run(args: string[]): Promise<{ status: number | null; out: string }> {
  return await new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'scripts/measure-route.mjs', ...args],
      { cwd: process.cwd() })
    let out = ''
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d: string) => { out += d })
    child.stderr.on('data', (d: string) => { out += d })
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      reject(new Error(`script timed out: ${out}`))
    }, 90_000)
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, out }) })
  })
}

describe('measure-route.mjs 的参数边界', () => {
  it('--repeat 非法时干净报错退出，不打印 ×NaN', async () => {
    const { status, out } = await run(['--repeat', 'abc', '--only', 'jianshi:12:solo'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/repeat/)
    expect(out).not.toMatch(/×NaN/)
  }, 120_000)

  it('--only 的等级非法时干净报错退出，不跑出 NaN 经验', async () => {
    const { status, out } = await run(['--only', 'jianshi:abc:solo'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/only/)
    expect(out).not.toMatch(/NaN/)
  }, 120_000)
})
