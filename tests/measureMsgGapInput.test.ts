import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'

/**
 * measure-msg-gap.mjs 是定失活期限的唯一数值依据，跑的人会顺手试各种参数。
 * 空分组 / 非法分组必须给一句能看懂的话并退出，而不是在 `bots[0].st` 上抛栈。
 */
async function run(args: string[]): Promise<{ status: number | null; out: string }> {
  return await new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'scripts/measure-msg-gap.mjs', ...args],
      { cwd: process.cwd() })
    let out = ''
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d: string) => { out += d })
    child.stderr.on('data', (d: string) => { out += d })
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      reject(new Error(`script timed out: ${out}`))
    }, 20_000)
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, out }) })
  })
}

describe('measure-msg-gap.mjs 的参数边界', () => {
  it.each(['0', 'abc'])('--players=%s 时干净报错退出，不在 bots[0] 上抛 TypeError', async (v) => {
    const { status, out } = await run([`--players=${v}`, '--seconds=1'])
    expect(status, out).toBe(1)
    expect(out).not.toContain('TypeError')
    expect(out).toMatch(/players/)
  }, 30_000)

  it('--seconds 非法时干净报错退出，不说 NaNs', async () => {
    const { status, out } = await run(['--seconds=abc', '--players=1'])
    expect(status, out).toBe(1)
    expect(out).toMatch(/seconds/)
    expect(out).not.toMatch(/NaN/)
  }, 30_000)
})
