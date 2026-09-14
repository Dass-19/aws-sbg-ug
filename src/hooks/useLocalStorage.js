import { useState, useEffect } from 'react';

/**
 * Custom hook to safely sync and persist React state in localStorage.
 *
 * @param {string} key - localStorage key
 * @param {*} initialValue - Fallback initial value
 * @returns {[*, Function]} Stored state and setter function
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        const parsed = JSON.parse(item);
        if (Array.isArray(initialValue) && (!Array.isArray(parsed) || parsed.length !== initialValue.length)) {
          return initialValue;
        }
        return parsed;
      }
      return initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn(`Error writing to localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
