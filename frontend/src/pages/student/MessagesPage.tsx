import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { fetchConversations, fetchMessages, fetchStudentDashboard, sendMessage } from '../../api/student'
import type { ChatUser, Message } from '../../api/types'
import { useCurrentUser } from '../../app/userContext'
import { PageHeader } from '../../components/PageHeader'
import { formatDateTime } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import styles from './MessagesPage.module.css'

function loadPage() {
  return Promise.all([fetchConversations(), fetchStudentDashboard()])
}

export function MessagesPage() {
  const state = useAsync(loadPage)
  // Выбранный собеседник живёт в адресе (?with=<id>), чтобы ссылкой можно было открыть нужный диалог
  const [params, setParams] = useSearchParams()

  if (state.status === 'loading') {
    return <p className={styles.status}>Загружаем сообщения…</p>
  }
  if (state.status === 'error') {
    return (
      <p className={styles.status} role="alert">
        Не удалось загрузить сообщения: {state.error.message}. Обновите страницу.
      </p>
    )
  }

  const [conversations, dashboard] = state.data
  const selected = conversations.find((c) => c.user.id === params.get('with'))?.user ?? conversations[0]?.user

  return (
    <>
      <PageHeader
        id="messages-title"
        eyebrow={`Студент · ${dashboard.group.name}`}
        title="Сообщения"
        subtitle="Переписка с участниками вашей практики."
      />

      {!selected ? (
        <p className={styles.status}>Собеседников пока нет — они появятся, когда вас добавят в практику.</p>
      ) : (
        <div className={styles.layout}>
          <nav className={styles.contacts} aria-label="Собеседники">
            <ul>
              {conversations.map(({ user }) => (
                <li key={user.id}>
                  <button
                    type="button"
                    className={`${styles.contact} ${user.id === selected.id ? styles.contactActive : ''}`}
                    aria-current={user.id === selected.id ? 'true' : undefined}
                    onClick={() => setParams({ with: user.id }, { replace: true })}
                  >
                    <span className={styles.contactName}>{user.full_name}</span>
                    <span className={styles.contactRole}>{user.position}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          {/* key сбрасывает черновик и ошибку при смене собеседника */}
          <Chat key={selected.id} peer={selected} />
        </div>
      )}
    </>
  )
}

function Chat({ peer }: { peer: ChatUser }) {
  const { user: me } = useCurrentUser()
  const load = useCallback(() => fetchMessages(peer.id), [peer.id])
  const messages = useAsync(load)
  // Отправленные в этом диалоге сообщения дописываются к загруженным без повторного запроса
  const [sent, setSent] = useState<Message[]>([])
  const listRef = useRef<HTMLOListElement>(null)
  const count = (messages.data?.length ?? 0) + sent.length
  // Новые сообщения внизу: после загрузки и отправки прокручиваем к последнему
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [count])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const text = draft.trim()
    if (!text || sending) return
    setSending(true)
    setError(null)
    try {
      const message = await sendMessage(peer.id, text)
      setSent((list) => [...list, message])
      setDraft('')
    } catch (err) {
      // Черновик не стираем, чтобы текст не потерялся
      setError(err instanceof Error ? err.message : 'неизвестная ошибка')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className={styles.chat} aria-labelledby="chat-title">
      <h2 id="chat-title" className={styles.chatTitle}>
        {peer.full_name}
      </h2>

      <div className={styles.messages} aria-live="polite">
        {messages.status === 'loading' && <p className={styles.status}>Загружаем переписку…</p>}
        {messages.status === 'error' && (
          <p className={styles.status} role="alert">
            Не удалось загрузить переписку: {messages.error.message}.
          </p>
        )}
        {messages.status === 'success' &&
          (count === 0 ? (
            <p className={styles.status}>Начните переписку.</p>
          ) : (
            <ol ref={listRef} className={styles.list}>
              {[...messages.data, ...sent].map((m) => {
                const mine = m.author_id === me?.id
                return (
                  <li key={m.id} className={`${styles.message} ${mine ? styles.mine : ''}`}>
                    <p className={styles.author}>{mine ? 'Вы' : peer.full_name}</p>
                    <p className={styles.text}>{m.text}</p>
                    <time className={styles.time} dateTime={m.created_at}>
                      {formatDateTime(m.created_at)}
                    </time>
                  </li>
                )
              })}
            </ol>
          ))}
      </div>

      <form className={styles.form} onSubmit={submit}>
        <label className={styles.label} htmlFor="message-text">
          Сообщение
        </label>
        <textarea
          id="message-text"
          className={styles.textarea}
          placeholder="Напишите сообщение"
          rows={4}
          maxLength={4000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit()
          }}
        />
        {error && (
          <p className={styles.error} role="alert">
            Не удалось отправить: {error}. Попробуйте ещё раз.
          </p>
        )}
        <button type="submit" className={styles.send} disabled={!draft.trim() || sending}>
          {sending ? 'Отправляем…' : 'Отправить'}
        </button>
      </form>
    </section>
  )
}
