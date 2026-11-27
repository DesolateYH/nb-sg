import { describe, it, expect } from 'vitest'
import { argValue } from '../scripts/lib/cliArg.mjs'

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
