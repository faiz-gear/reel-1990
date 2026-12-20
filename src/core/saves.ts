import type { Life, Library, Progress, Snapshot } from './model'

interface SavedLife {
  g: Life
  forks: Life[]
  stamp: number
}
export interface Backup {
  version: 'reel-1990-v4'
  slots: (SavedLife | null)[]
  meta: Library
  slot: number
}
export interface StoragePort {
  read(): Promise<unknown>
  write(backup: Snapshot<Backup>, replace?: boolean): Promise<void>
}
export type SaveStatus =
  'memory' | 'reading' | 'saving' | 'saved' | 'unsaved' | 'unreadable' | 'importing' | 'importError'
export type SaveOperation =
  | { type: 'retry' }
  | { type: 'load'; slot: number }
  | { type: 'copy'; slot: number; overwrite?: boolean }
  | { type: 'replay'; index: number; slot: number; library?: boolean; overwrite?: boolean }
  | { type: 'previewImport'; json: string }
  | { type: 'cancelImport' }
  | { type: 'import'; token: number }
export function isSaveOperation(op: { type: string }): op is SaveOperation {
  return ['retry', 'load', 'copy', 'replay', 'previewImport', 'cancelImport', 'import'].includes(
    op.type,
  )
}
export interface SaveOptions {
  storage?: StoragePort
  onStatus?: (status: SaveStatus) => void
  now?: () => number
}

export function freeze<T>(value: T): Snapshot<T> {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const item of Object.values(value)) freeze(item)
  }
  return value as Snapshot<T>
}

export function createSaves(
  engine: Progress,
  { storage, onStatus, now }: SaveOptions & { now: () => number },
  onChangeLife: () => void,
  parseBackup: (source: unknown) => Backup,
) {
  let slots: Backup['slots'] = [null, null, null]
  let status: SaveStatus = 'memory'
  let revision = 0
  let nextToken = 0
  let candidate: { token: number; data: Backup } | null = null
  let pending = Promise.resolve()
  function update(next: SaveStatus) {
    status = next
    onStatus?.(next)
  }
  function restore(data: Backup) {
    slots = data.slots
    const selected = slots[data.slot - 1]
    Object.assign(engine, {
      slot: data.slot,
      meta: data.meta,
      g: selected?.g ?? null,
      forks: selected?.forks ?? [],
    })
    onChangeLife()
  }
  async function open() {
    if (!storage) return
    update('reading')
    try {
      const source = await storage.read()
      if (source !== null) restore(parseBackup(source))
      update('saved')
    } catch {
      update('unreadable')
    }
  }
  function capture() {
    const { g, slot, forks } = engine
    if (g) slots[slot - 1] = { g, forks, stamp: now() }
  }
  function backup() {
    if (status === 'reading' || status === 'unreadable') return null
    return freeze<Backup>(
      structuredClone({ version: 'reel-1990-v4', slots, slot: engine.slot, meta: engine.meta }),
    )
  }
  function commit(refresh = true) {
    candidate = null
    if (refresh) capture()
    if (!storage) return status
    const data = backup()
    if (!data) return status
    const ticket = ++revision
    update('saving')
    pending = pending.then(async () => {
      try {
        await storage.write(data)
        if (ticket === revision) update('saved')
      } catch {
        if (ticket === revision) update('unsaved')
      }
    })
    return status
  }
  function protection() {
    if (status === 'saving') return '正在保存，请稍后再试'
    if (status === 'unsaved') return '尚未保存。请先重试，或导出备份保留最新进度。'
    return null
  }
  function replace(slot: number, overwrite?: boolean) {
    if (![1, 2, 3].includes(slot)) return '请选择存档位置'
    if (protection()) return protection()
    return !overwrite && slots[slot - 1] ? '需要确认覆盖原档' : null
  }
  function blocked() {
    if (status === 'importing') return '正在恢复，请稍候'
    if (status === 'reading') return '正在读取存档'
    if (status === 'unreadable') return '本地存档读取失败，请先重试'
    return null
  }
  function handle(op: SaveOperation) {
    if (status === 'unreadable' && op.type === 'retry') {
      pending = open()
      return null
    }
    if (blocked()) return blocked()
    if (op.type === 'retry') {
      if (status !== 'unsaved') return '没有需要重试的进度'
      commit(false)
      return null
    }
    if (op.type === 'cancelImport') {
      candidate = null
      return null
    }
    if (protection()) return protection()
    if (op.type === 'previewImport') {
      candidate = null
      try {
        const data = parseBackup(JSON.parse(op.json))
        candidate = { token: ++nextToken, data }
        return null
      } catch {
        return '无法读取这份备份，请选择本游戏导出的完整 JSON 文件'
      }
    }
    if (op.type === 'import') {
      if (!candidate || candidate.token !== op.token) return '这次确认已失效，请重新选择文件'
      const { data } = candidate
      candidate = null
      if (!storage) {
        restore(data)
        return null
      }
      update('importing')
      pending = pending.then(async () => {
        try {
          await storage.write(freeze(structuredClone(data)), true)
          restore(data)
          update('saved')
        } catch {
          update('importError')
        }
      })
      return null
    }
    if (op.type === 'load') {
      const slot = op.slot
      const item = slots[slot - 1]
      if (!item) return '没有找到这卷存档'
      if (slot !== engine.slot) {
        Object.assign(engine, { g: item.g, forks: item.forks, slot })
        onChangeLife()
        commit(false)
      }
      return null
    }
    if (op.type === 'copy') {
      const slot = op.slot
      const reason = replace(slot, op.overwrite)
      if (reason) return reason
      if (!engine.g || engine.slot === slot) return '请选择其他档位'
      engine.g = structuredClone(engine.g)
      if (!engine.g.done) engine.g.runid = uniqueId('copy-' + now())
      engine.forks = structuredClone(engine.forks)
      engine.slot = slot
      onChangeLife()
      commit()
      return null
    }
    const reason = replace(op.slot, op.overwrite)
    if (reason) return reason
    const source = op.library ? engine.meta.forks : engine.forks
    const fork = source[op.index]
    if (!fork || fork.done) return '找不到这条岔路'
    engine.g = structuredClone(fork)
    engine.g.runid = uniqueId('fork-' + now(), fork.runid)
    engine.forks = structuredClone(source.slice(0, op.index + 1))
    engine.slot = op.slot
    onChangeLife()
    commit()
    return null
  }
  function uniqueId(prefix: string, previous?: string) {
    let id = prefix
    let suffix = 1
    while (
      id === previous ||
      slots.some((x) => x?.g.runid === id) ||
      engine.meta.runs.some((x) => x.id === id)
    )
      id = prefix + '-' + suffix++
    return id
  }
  function preview() {
    return candidate
      ? freeze({
          token: candidate.token,
          names: candidate.data.slots.map((x) => x?.g.name ?? null),
        })
      : undefined
  }
  capture()
  const ready = (pending = open())
  return {
    handle,
    preview,
    uniqueId,
    blocked,
    replace,
    protection,
    ready,
    commit,
    backup,
    idle: () => pending,
    status: () => status,
  }
}
