import { useState, useEffect } from 'react'

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (err) {
      console.error(err)
    }
  }

  // Sync across tabs — the 'storage' event only fires in OTHER tabs, never the current one,
  // so this won't cause double-updates locally.
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key !== key) return
      try {
        setStoredValue(e.newValue ? JSON.parse(e.newValue) : initialValue)
      } catch {
        // ignore malformed values
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [key])

  return [storedValue, setValue]
}
