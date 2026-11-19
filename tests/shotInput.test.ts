import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'

/** shot.mjs 的数值参数写错要在启动浏览器前就说人话退出，别把 NaN 截进图里。 */
async function run(args: string[]): Promise<{ status: number | null; out: string }> {
  return await new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'scripts/shot.mjs', ...args], { cwd: process.cwd() })
    let out = ''
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d: string) => { out += d })
    child.stderr.on('data', (d: string) => { out += d })
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      reject(new Error(`script timed out: ${out}`))
    }, 120_000)
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, out }) })
  })
}

describe('shot.mjs 的数值参数边界', () => {
  it('--bounty-killed 非法时干净报错退出，不把 NaN 按进悬赏', async () => {
    const { status, out } = await run(['--bounty', 'zhuyeqing', '--bounty-killed', 'abc'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/bounty-killed/)
    expect(out).not.toMatch(/NaN/)
  }, 150_000)

  it('--at 非法时干净报错退出，不把 NaN 坐标摆进快照', async () => {
    const { status, out } = await run(['--at', 'abc'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/--at/)
    expect(out).not.toMatch(/NaN/)
  }, 150_000)

  it('--daytime 非法时干净报错退出，不把 NaN tick 拨进房间', async () => {
    const { status, out } = await run(['--daytime', 'abc'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/daytime/)
    expect(out).not.toMatch(/NaN/)
  }, 150_000)
})
