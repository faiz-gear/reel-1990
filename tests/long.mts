import { qaPath } from './paths.mts'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { sweep } from './strategy.mts'

mkdirSync(qaPath('long'), { recursive: true })
const dir = mkdtempSync(qaPath('long/run-'))
console.log('Evidence', dir)
function save(name: string, data: unknown) {
  writeFileSync(dir + '/' + name + '.json', JSON.stringify(data, null, 2) + '\n')
}
const start = Date.now()
const seconds = () => Math.round((Date.now() - start) / 1000)
const { summary, rows, coverage } = sweep(Number(process.env.COUNT ?? 10000), {
  failure: (trace) => save('failure', trace),
  progress: (n) => console.log('simulated', n, 'elapsed', seconds(), 's'),
})
const result = { ...summary, seconds: seconds() }
save('summary', result)
save('lives', rows)
save('coverage', coverage)
console.log(JSON.stringify(result, null, 2))
