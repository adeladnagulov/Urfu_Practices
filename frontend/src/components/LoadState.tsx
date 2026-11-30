/** Текст «Загружаем …» или «Не удалось загрузить …» вместо страницы, пока данных нет. */
export function LoadState({ state, what }: { state: { status: string; error?: Error }; what: string }) {
  if (state.error) {
    return (
      <p className="muted" role="alert">
        Не удалось загрузить {what}: {state.error.message}. Обновите страницу.
      </p>
    )
  }
  return <p className="muted">Загружаем {what}…</p>
}
