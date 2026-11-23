import { describe, it, expect } from 'vitest'
import { existsSync, statSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { withTempDir, makeTempDir } from './helpers/tempDir'

describe('tempDir 夹具（用完必清）', () => {
  it('withTempDir 传入真实存在的前缀目录', () => {
    withTempDir((dir) => {
      expect(existsSync(dir)).toBe(true)
      expect(statSync(dir).isDirectory()).toBe(true)
      expect(basename(dir)).toMatch(/^nbsg-test-/)
    })
  })

  it('正常返回后目录被清掉', () => {
    let dir = ''
    withTempDir((d) => { dir = d; writeFileSync(`${d}/x.txt`, 'x'); return 1 })
    expect(existsSync(dir)).toBe(false)
  })

  it('回调抛异常也清理，并原样重抛', () => {
    let dir = ''
    expect(() => withTempDir((d) => { dir = d; throw new Error('boom') })).toThrow('boom')
    expect(existsSync(dir)).toBe(false)
  })

  it('makeTempDir 的 cleanup 可重复调用', () => {
    const { dir, cleanup } = makeTempDir()
    expect(existsSync(dir)).toBe(true)
    cleanup()
    cleanup()
    expect(existsSync(dir)).toBe(false)
  })

  it('自定义前缀生效', () => {
    withTempDir((d) => expect(basename(d)).toMatch(/^probe-/), 'probe-')
  })
})
