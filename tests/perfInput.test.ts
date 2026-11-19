import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'

/** perf.mjs 的数值参数写错要在开头就说人话退出，别量出一堆 NaN 还让回归门假 FAIL。 */
async function run(args: string[]): Promise<{ status: number | null; out: string }> {
  return await new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'scripts/perf.mjs', '--no-browser', ...args],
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

describe('perf.mjs 的数值参数边界', () => {
  it.each([
    ['sec', 'abc'],
    ['bots', 'abc'],
    ['tick-min', 'abc'],
  ])('--%s=%s 时干净报错退出，不量出 NaN', async (name, value) => {
    const { status, out } = await run([`--${name}`, value])
    expect(status, out).toBe(1)
    expect(out, out).toMatch(/参数错误/)
    expect(out, out).not.toMatch(/NaN/)
  }, 120_000)
})
