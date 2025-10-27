import { useState, useEffect, useCallback } from 'react'

/**
 * Custom hook for managing localStorage with state synchronization
 * @param key - The localStorage key
 * @param initialValue - The initial value if no value is stored
 * @returns [storedValue, setValue, removeValue] tuple
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void, () => void] {
  // Get from local storage then parse stored json or return initialValue
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  // Return a wrapped version of useState's setter function that persists the new value to localStorage
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        // Allow value to be a function so we have the same API as useState
        const valueToStore = value instanceof Function ? value(storedValue) : value

        // Save state
        setStoredValue(valueToStore)

        // Save to local storage
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error)
      }
    },
    [key, storedValue]
  )

  // Remove value from localStorage
  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key)
      setStoredValue(initialValue)
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error)
    }
  }, [key, initialValue])

  // Listen for changes to this key in localStorage from other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue))
        } catch (error) {
          console.warn(`Error parsing localStorage value for key "${key}":`, error)
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [key])

  return [storedValue, setValue, removeValue]
}

/**
 * Custom hook for managing localStorage with automatic cleanup
 * @param key - The localStorage key
 * @param initialValue - The initial value if no value is stored
 * @returns [storedValue, setValue] tuple
 */
export function useLocalStorageSimple<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [value, setValue] = useLocalStorage(key, initialValue)

  return [value, setValue]
}

/**
 * Custom hook for managing localStorage that returns undefined if not found
 * @param key - The localStorage key
 * @returns [storedValue, setValue, removeValue] tuple where value can be undefined
 */
export function useLocalStorageOptional<T>(
  key: string
): [T | undefined, (value: T) => void, () => void] {
  const [storedValue, setValue, removeValue] = useLocalStorage<T | undefined>(key, undefined)

  return [storedValue, setValue, removeValue]
}
