import { openDB } from 'idb'
import { useCallback } from 'react'

const DB_NAME    = 'unipro-offline-db'
const DB_VERSION = 1
const STORES     = ['orders', 'teams', 'kits', 'activities', 'tasks']

// Singleton DB promise — opened once and reused
const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    STORES.forEach(name => {
      if (!db.objectStoreNames.contains(name)) {
        db.createObjectStore(name, { keyPath: 'id' })
      }
    })
  },
})

export function useOfflineStorage(storeName) {
  // Persist a single item or an array of items
  const put = useCallback(async (items) => {
    const db  = await dbPromise
    const arr = Array.isArray(items) ? items : [items]
    const tx  = db.transaction(storeName, 'readwrite')
    await Promise.all([...arr.map(item => tx.store.put(item)), tx.done])
  }, [storeName])

  // Read all items from the store
  const getAll = useCallback(async () => {
    const db = await dbPromise
    return db.getAll(storeName)
  }, [storeName])

  // Read a single item by id
  const getById = useCallback(async (id) => {
    const db = await dbPromise
    return db.get(storeName, id)
  }, [storeName])

  // Delete one item
  const remove = useCallback(async (id) => {
    const db = await dbPromise
    return db.delete(storeName, id)
  }, [storeName])

  // Wipe the entire store (e.g. after full refresh)
  const clear = useCallback(async () => {
    const db = await dbPromise
    return db.clear(storeName)
  }, [storeName])

  return { put, getAll, getById, remove, clear }
}
