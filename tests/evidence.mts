import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import {
  appendFileSync,
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
import { release } from 'node:os'
import { join } from 'node:path'
import { isDeepStrictEqual, parseArgs } from 'node:util'
import { chromePath, gamePath } from './paths.mts'

type Run = {
  commit: string
  clean: boolean
  inputs: {
    tree: string
    htmlSha256: string
    command: string
    script: string
    environment: Record<string, string>
  }
}
const hash = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex')

export function hashFiles(dir: string) {
  const root = join(dir, 'artifacts')
  const files: Record<string, string> = {}
  for (const name of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    const path = join(root, name)
    const stat = lstatSync(path)
    if (stat.isDirectory()) continue
    if (!stat.isFile()) throw Error('证据须为普通文件 ' + path)
    files[name] = hash(path)
  }
  return files
}

export function canReuse(dir: string, current: Run) {
  if (!current.clean) return false
  try {
    const record = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'))
    return (
      record.passed === true &&
      record.clean === true &&
      typeof record.commit === 'string' &&
      !!record.files['command.log'] &&
      isDeepStrictEqual(record.inputs, current.inputs) &&
      isDeepStrictEqual(record.files, hashFiles(dir))
    )
  } catch {
    return false
  }
}

const read = (command: string, ...args: string[]) =>
  execFileSync(command, args, { encoding: 'utf8' }).trim()

function workspace() {
  const [commit, tree] = read('git', 'rev-parse', 'HEAD', 'HEAD^{tree}').split('\n')
  const clean = !read('git', 'status', '--porcelain', '--untracked-files=all')
  return { commit, tree, clean }
}

function describe(suite: string): Run {
  const { commit, tree, clean } = workspace()
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
  const { locale, timeZone } = Intl.DateTimeFormat().resolvedOptions()
  const environment: Record<string, string> = {
    node: process.version,
    npm: read('npm', '--version'),
    locale,
    timeZone,
    system: [process.platform, process.arch, release()].join(' '),
    nodeEnv: process.env.NODE_ENV ?? '',
  }
  if (suite === 'long') environment.count = process.env.COUNT ?? '10000'
  if (suite.startsWith('browser:')) {
    environment.chromePath = chromePath
    environment.chrome = read(chromePath, '--version')
  }
  return {
    commit,
    clean,
    inputs: {
      tree,
      htmlSha256: hash(gamePath),
      command: 'npm run ' + suite,
      script: scripts[suite],
      environment,
    },
  }
}

async function verify() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { reuse: { type: 'string' } },
  })
  const [suite] = positionals
  const suites = [
    'check',
    'browser:basic',
    'browser:saves',
    'browser:play',
    'browser:desktop',
    'long',
  ]
  if (positionals.length !== 1 || !suites.includes(suite))
    throw Error('npm run verify -- <' + suites.join('|') + '> [--reuse <证据目录>]')

  const before = workspace()
  execFileSync('npm', ['run', 'build'], { stdio: 'inherit' })
  const run = describe(suite)
  run.clean &&= before.clean && before.tree === run.inputs.tree
  if (values.reuse && !process.env.CI && canReuse(values.reuse, run)) {
    console.log('复用已核对的验证记录', run.inputs.command, values.reuse)
    return
  }

  mkdirSync('qa/evidence', { recursive: true })
  const dir = mkdtempSync('qa/evidence/run-')
  const artifacts = join(dir, 'artifacts')
  mkdirSync(artifacts)
  console.log('执行', run.inputs.command, '证据目录', dir)
  const child = spawn('npm', ['run', suite], {
    env: { ...process.env, REEL_QA_DIR: artifacts },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  for (const stream of [child.stdout, child.stderr]) {
    stream.on('data', (chunk) => {
      appendFileSync(join(artifacts, 'command.log'), chunk)
      process.stdout.write(chunk)
    })
  }
  const [code] = await once(child, 'close')
  const passed = code === 0
  if (passed && suite === 'check')
    cpSync('coverage', join(artifacts, 'coverage'), { recursive: true })
  run.clean &&= isDeepStrictEqual(run, describe(suite))
  const record = { ...run, passed, files: hashFiles(dir) }
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(record, null, 2) + '\n')
  console.log('验证记录', dir, run.clean && passed ? '可复用' : '不可复用')
  if (!passed) process.exitCode = code || 1
}

if (import.meta.main) await verify()
