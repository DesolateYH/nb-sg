import { describe, it, expect } from 'vitest'
import { argValue } from '../scripts/lib/cliArg.mjs'

describe('argValue 核心取值', () => {
  it('--flag=value 与 --flag value 两种写法取到同一个值', () => {
    expect(argValue(['--bots=8'], 'bots', 20)).toBe('8')
    expect(argValue(['--bots', '8'], 'bots', 20)).toBe('8')
  })
})
