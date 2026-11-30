import { useCallback, useEffect, useState } from 'react'

type AsyncState<T> =
  | { status: 'loading'; data?: undefined; error?: undefined }
  | { status: 'success'; data: T; error?: undefined }
  | { status: 'error'; data?: undefined; error: Error }

/**
 * Загружает данные при монтировании компонента и при смене `load`.
 * `reload()` перечитывает их, не сбрасывая уже показанные данные в «загрузку».
 * `load` должна быть стабильной (функция модуля или useCallback), иначе запрос будет повторяться.
 */
export function useAsync<T>(load: () => Promise<T>): AsyncState<T> & { reload: () => void } {
  // Результат помнит, какой функцией получен: при смене load старые данные не показываются как новые
  const [result, setResult] = useState<{ load: () => Promise<T>; state: AsyncState<T> } | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    load().then(
      (data) => {
        if (!cancelled) setResult({ load, state: { status: 'success', data } })
      },
      (error: unknown) => {
        if (!cancelled) {
          const err = error instanceof Error ? error : new Error(String(error))
          setResult({ load, state: { status: 'error', error: err } })
        }
      },
    )
    return () => {
      cancelled = true
    }
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const state: AsyncState<T> = result?.load === load ? result.state : { status: 'loading' }
  return { ...state, reload }
}
