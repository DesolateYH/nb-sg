import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { argValue, argEcho } from '../scripts/lib/cliArg.mjs'
import { parsePerfArgs } from '../scripts/lib/perfArgs.mjs'

describe('argValue 核心取值', () => {
  it('--flag=value 与 --flag value 两种写法取到同一个值', () => {
    expect(argValue(['--bots=8'], 'bots', 20)).toBe('8')
    expect(argValue(['--bots', '8'], 'bots', 20)).toBe('8')
  })
})

describe('argValue 边界与坏输入守门', () => {
  it('argv 里混入非字符串条目不抛错，继续找目标 flag', () => {
    expect(argValue([1, null, '--bots', '8'] as unknown as string[], 'bots', 20)).toBe('8')
    // 紧跟的值不是字符串就当没给值：布尔开关返回 true，不把对象/数字当值。
    expect(argValue(['--bots', 42] as unknown as string[], 'bots', 20)).toBe(true)
  })

  it('等号形式的值可以是空串、可以含 =、可以以 -- 开头', () => {
    expect(argValue(['--remote='], 'remote', 'fallback')).toBe('')
    expect(argValue(['--params=a=b'], 'params', null)).toBe('a=b')
    expect(argValue(['--remote=--weird'], 'remote', null)).toBe('--weird')
  })

  it('空格形式下以 -- 开头的是下一个 flag，当前开关按布尔 true', () => {
    expect(argValue(['--bots', '--sec', '1'], 'bots', 20)).toBe(true)
    expect(argValue(['--bots'], 'bots', 20)).toBe(true)
  })

  it('重复 flag 按出现顺序取第一个，混用两种写法也一样', () => {
    expect(argValue(['--bots=8', '--bots', '9'], 'bots', 20)).toBe('8')
    expect(argValue(['--bots', '8', '--bots=9'], 'bots', 20)).toBe('8')
  })

  it('前缀相同但不带等号的 token 不误命中，非数组入参回退默认值', () => {
    expect(argValue(['--bo', '--botsy=1'], 'bots', 20)).toBe(20)
    expect(argValue(null, 'bots', 20)).toBe(20)
    expect(argValue('x' as unknown as string[], 'bots', 20)).toBe(20)
  })
})

describe('三处脚本共用同一份 argValue', () => {
  it('perf 的 --flag=value 与空格写法解析出完全相同的 OPT', () => {
    const eq = parsePerfArgs([
      '--bots=15', '--sec=30', '--build=off', '--no-browser', '--remote=http://x/sg',
    ])
    const sp = parsePerfArgs([
      '--bots', '15', '--sec', '30', '--build', 'off', '--no-browser', '--remote', 'http://x/sg',
    ])
    expect(eq).toEqual(sp)
    expect(eq.bots).toBe(15)
    expect(eq.seconds).toBe(30)
    expect(eq.build).toBe(false)
    expect(eq.browser).toBe(false)
    expect(eq.remote).toBe('http://x/sg')
  })

  it('perf/shot/measure-connection 都从 cliArg 取 argValue，不再各自内联 argv 查找', () => {
    const perf = readFileSync('scripts/lib/perfArgs.mjs', 'utf8')
    expect(perf).toMatch(/from '\.\/cliArg\.mjs'/)
    expect(perf).not.toMatch(/function arg\(/)
    for (const file of ['scripts/shot.mjs', 'scripts/measure-connection.mjs']) {
      const src = readFileSync(file, 'utf8')
      expect(src, file).toMatch(/from '\.\/lib\/cliArg\.mjs'/)
      expect(src, file).toMatch(/argValue\(argv/)
      expect(src, file).not.toMatch(/argv\.indexOf\(/)
    }
  })
})

describe('argEcho 参数回显', () => {
  it('只回显实际给出的 flag，统一渲染成 --flag=value；布尔开关显示 true', () => {
    expect(argEcho(['--bots=8', '--stall'], ['bots', 'sec', 'stall']))
      .toBe('--bots=8 --stall=true')
    expect(argEcho(['--bots', '8'], ['bots', 'sec'])).toBe('--bots=8')
    expect(argEcho(['--sec=1'], [])).toBe('')
  })

  it('两种写法回显同一串，乱入的非字符串 flag 名与非数组入参不抛错', () => {
    const eq = argEcho(['--bots=8', '--sec=1'], ['bots', 'sec'])
    const sp = argEcho(['--bots', '8', '--sec', '1'], ['bots', 'sec'])
    expect(eq).toBe(sp)
    expect(eq).toBe('--bots=8 --sec=1')
    expect(argEcho(['--bots=8'], [1, null, 'bots'] as unknown as string[]))
      .toBe('--bots=8')
    expect(argEcho(null, ['bots'])).toBe('')
  })

  it('measure-connection 启动时打印有效参数回显，便于确认参数没被静默吞掉', () => {
    const src = readFileSync('scripts/measure-connection.mjs', 'utf8')
    expect(src).toMatch(/argEcho\(argv, \['bots', 'sec', 'stall'\]\)/)
    expect(src).toMatch(/参数 \$\{argEcho/)
  })
})
