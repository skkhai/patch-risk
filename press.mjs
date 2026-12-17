const tools = [
  {
    ...{
      id: 'patch-risk',
      desc: 'Flag additions worth reviewing in a unified diff. Checks common debug statements, focused tests and suppression comments.',
      input: '+console.log(x)\n-old\n+test.only("cart")',
      group: 'Git',
    },
    fn: (s) =>
      s
        .split('\n')
        .flatMap((x, i) =>
          /^\+(?!\+\+)/.test(x) &&
          /console\.(log|debug)|\bdebugger\b|(?:test|it|describe)\.only|@ts-ignore|eslint-disable/.test(
            x,
          )
            ? [i + 1 + '  ' + x.slice(1)]
            : [],
        )
        .join('\n'),
  },
]

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
export { tools }
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const args = process.argv.slice(2)
    if (args[0] === '--list' || args[0] === '--help') {
      console.log(tools.map((t) => t.id + '  ' + t.desc).join('\n'))
    } else {
      const names =
        tools.length === 1 ? [tools[0].id] : (args.shift() || '').split(',')
      const chain = names.map((n) => tools.find((t) => t.id === n))
      if (chain.includes(undefined) || args.length > 1)
        throw Error('Check arguments with --list')
      let text =
        args[0] === '--demo'
          ? chain[0].input
          : readFileSync(!args.length || args[0] === '-' ? 0 : args[0], 'utf8')
      for (const tool of chain) text = tool.fn(text.replaceAll('\r\n', '\n'))
      process.stdout.write(text + (text.endsWith('\n') || !text ? '' : '\n'))
    }
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
