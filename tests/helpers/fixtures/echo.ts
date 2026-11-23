// spawnScript 测试夹具：打印可辨认的 stdout/stderr，并按需用指定码退出。
process.stdout.write(`OUT:${process.argv.slice(2).filter((a) => !a.startsWith('--')).join(',')}\n`)
process.stderr.write('ERR:boom\n')
process.exit(process.argv.includes('--fail') ? 7 : 0)
