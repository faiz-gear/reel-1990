import type { StoragePort } from './core/saves'

const storeName = 'progress'
function connect(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('cn.reel90.v4', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('请关闭其他正在使用存档的页面'))
    request.onsuccess = () => resolve(request.result)
  })
}

// Success of a single put is not a commit. Even a synchronous clone error
// on a later put must abort every earlier request in this transaction.
async function transaction<T>(mode: IDBTransactionMode, issue: (store: IDBObjectStore) => () => T) {
  const db = await connect()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode)
      tx.onabort = () => reject(tx.error ?? new Error('存档事务中止'))
      try {
        const result = issue(tx.objectStore(storeName))
        tx.oncomplete = () => resolve(result())
      } catch (error) {
        tx.abort()
        reject(error)
      }
    })
  } finally {
    db.close()
  }
}

export function indexedDBStorage(): StoragePort {
  let revision = 0
  return {
    async read() {
      const data = await transaction('readonly', (store) => {
        const records = store.getAll()
        const keys = store.getAllKeys()
        return () => new Map(keys.result.map((k, i) => [k, records.result[i]]))
      })
      if (data.size === 0) {
        revision = 0
        return null
      }
      revision = data.get('revision')
      if (!Number.isSafeInteger(revision) || revision < 1) throw Error('存档不完整')
      return {
        version: data.get('version'),
        slot: data.get('last'),
        meta: data.get('library'),
        slots: [1, 2, 3].map((i) => data.get(i)),
      }
    },
    async write(data, replace) {
      await transaction('readwrite', (store) => {
        // Another tab may have committed since we opened this file.
        const previous = store.get('revision')
        previous.onsuccess = () => {
          if ((previous.result ?? 0) !== revision) return store.transaction.abort()
          try {
            data.slots.forEach((s, i) => {
              if (replace || revision === 0 || i + 1 === data.slot) store.put(s, i + 1)
            })
            store.put(data.meta, 'library')
            store.put(data.slot, 'last')
            store.put(data.version, 'version')
            store.put(revision + 1, 'revision')
          } catch {
            store.transaction.abort()
          }
        }
        return () => {
          revision++
        }
      })
    },
  }
}
