import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useOutletContext, useParams } from 'react-router'
import { addTaskComment, fetchAssignment, submitResult } from '../../api/student'
import type { StudentAssignmentDetail } from '../../api/types'
import type { LayoutContext } from '../../app/userContext'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate, pluralPoints } from '../../lib/format'
import { ALLOWED_EXTENSIONS, validateSubmission } from '../../lib/submission'
import { useAsync } from '../../lib/useAsync'
import styles from './TaskModal.module.css'

/** Контекст, который страница «Задания» передаёт карточке */
export type TaskOutletContext = LayoutContext & { onTaskChanged: () => void }

/** Сдавать можно, пока работа не отправлена или возвращена на доработку */
const CAN_SUBMIT = new Set(['not_submitted', 'revision_required'])

export function TaskModal() {
  const { id = '' } = useParams()
  const { user, onTaskChanged } = useOutletContext<TaskOutletContext>()
  const navigate = useNavigate()
  const location = useLocation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Где нажали кнопку мыши: выделение текста, отпущенное на подложке, не должно закрывать карточку
  const pressedOnBackdrop = useRef(false)

  const load = useCallback(() => fetchAssignment(id), [id])
  const task = useAsync(load)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  // Назад — если пришли со страницы приложения (например, из портфолио), иначе к списку заданий
  const close = () => (location.key !== 'default' ? navigate(-1) : navigate('/tasks'))

  const changed = () => {
    task.reload()
    onTaskChanged()
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="task-title"
      onClose={close}
      onMouseDown={(e) => (pressedOnBackdrop.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (pressedOnBackdrop.current && e.target === e.currentTarget) dialogRef.current?.close()
        pressedOnBackdrop.current = false
      }}
    >
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2 id="task-title" className={styles.title}>
            {task.status === 'success' ? task.data.title : 'Задание'}
          </h2>
          <button type="button" className={styles.closeBtn} aria-label="Закрыть" onClick={() => dialogRef.current?.close()}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className={styles.body}>
          {task.status === 'loading' && <p className={styles.muted}>Загружаем задание…</p>}
          {task.status === 'error' && (
            <p className={styles.muted} role="alert">
              Не удалось открыть задание: {task.error.message}.
            </p>
          )}
          {task.status === 'success' && (
            <TaskBody task={task.data} studentName={user?.full_name ?? ''} onChanged={changed} />
          )}
        </div>
      </div>
    </dialog>
  )
}

function TaskBody({ task, studentName, onChanged }: { task: StudentAssignmentDetail; studentName: string; onChanged: () => void }) {
  const score = task.my_submission?.score

  return (
    <>
      <p className={styles.meta}>
        <StatusBadge state={task.student_state} />
        <span>{studentName}</span>
        <span>Срок: {formatDate(task.deadline)}</span>
        <strong>
          {score ?? '—'} / {task.max_score} {pluralPoints(task.max_score)}
        </strong>
      </p>
      <p className={styles.description}>{task.description}</p>

      <h3 className={styles.section}>История сдачи</h3>
      {task.attempts.length === 0 ? (
        <p className={styles.muted}>Работа ещё не отправлена.</p>
      ) : (
        <ol className={styles.cards}>
          {task.attempts.map((a) => (
            <li key={a.number} className={styles.card}>
              <p className={styles.cardTitle}>Попытка {a.number}</p>
              <p className={styles.cardDate}>{formatDate(a.submitted_at)}</p>
              {a.comment && <p className={styles.cardText}>{a.comment}</p>}
              {a.link && (
                <p className={styles.cardText}>
                  <a href={a.link} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    {a.link}
                  </a>
                </p>
              )}
              {a.file && (
                <a href={a.file.download_url} download={a.file.original_name} className={`btn btn-outline ${styles.gap}`}>
                  Скачать {a.file.original_name}
                </a>
              )}
            </li>
          ))}
        </ol>
      )}

      {CAN_SUBMIT.has(task.student_state) && <SubmitForm taskId={task.id} onSubmitted={onChanged} />}
      {task.student_state === 'overdue' && <p className={styles.muted}>Срок сдачи прошёл — отправить работу уже нельзя.</p>}

      <h3 className={styles.section}>Комментарии</h3>
      {task.comments.length === 0 ? (
        <p className={styles.muted}>Комментариев пока нет.</p>
      ) : (
        <ol className={styles.cards}>
          {task.comments.map((c) => (
            <li key={c.id} className={styles.card}>
              <p className={styles.cardTitle}>{c.author.full_name}</p>
              <p className={styles.cardDate}>{formatDate(c.created_at)}</p>
              <p className={styles.cardText}>{c.text}</p>
            </li>
          ))}
        </ol>
      )}
      <CommentForm taskId={task.id} onAdded={onChanged} />
    </>
  )
}

function SubmitForm({ taskId, onSubmitted }: { taskId: string; onSubmitted: () => void }) {
  const [link, setLink] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const problem = validateSubmission(link, file)
    if (problem) {
      setError(problem)
      return
    }
    setSending(true)
    setError(null)
    try {
      await submitResult(taskId, { link: link.trim(), file, comment: comment.trim() })
      onSubmitted()
    } catch (err) {
      // Введённое не сбрасываем, чтобы можно было отправить ещё раз
      setError(`Не удалось отправить: ${err instanceof Error ? err.message : 'неизвестная ошибка'}.`)
      setSending(false)
    }
  }

  return (
    <form className={styles.box} onSubmit={submit} noValidate>
      <h3 className={styles.boxTitle}>Сдать результат</h3>

      <label className={styles.label} htmlFor="submit-link">
        Ссылка на артефакт
      </label>
      <input
        id="submit-link"
        type="url"
        className={`field ${styles.input}`}
        placeholder="https://..."
        value={link}
        onChange={(e) => setLink(e.target.value)}
      />

      <label className={styles.label} htmlFor="submit-file">
        Или файл
      </label>
      <input
        id="submit-file"
        type="file"
        className={`field ${styles.input} ${styles.file}`}
        accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(',')}
        aria-describedby="submit-file-hint"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <p id="submit-file-hint" className={styles.hint}>
        PDF, DOCX или ZIP, до 20 МБ.
      </p>

      <label className={styles.label} htmlFor="submit-comment">
        Комментарий
      </label>
      <textarea
        id="submit-comment"
        className={`field ${styles.textarea}`}
        rows={4}
        maxLength={2000}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={`btn btn-primary ${styles.gap}`} disabled={sending}>
        {sending ? 'Отправляем…' : 'Отправить на проверку'}
      </button>
    </form>
  )
}

function CommentForm({ taskId, onAdded }: { taskId: string; onAdded: () => void }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) {
      setError('Напишите текст комментария.')
      return
    }
    setSending(true)
    setError(null)
    try {
      await addTaskComment(taskId, text.trim())
      setText('')
      onAdded()
    } catch (err) {
      setError(`Не удалось добавить: ${err instanceof Error ? err.message : 'неизвестная ошибка'}.`)
    } finally {
      setSending(false)
    }
  }

  return (
    <form className={styles.box} onSubmit={submit} noValidate>
      <label className={styles.label} htmlFor="new-comment">
        Новый комментарий
      </label>
      <textarea
        id="new-comment"
        className={`field ${styles.textarea}`}
        rows={4}
        maxLength={2000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={`btn btn-outline ${styles.gap}`} disabled={sending}>
        {sending ? 'Добавляем…' : 'Добавить комментарий'}
      </button>
    </form>
  )
}
