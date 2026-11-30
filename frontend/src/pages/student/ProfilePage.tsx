import { useState, type FormEvent } from 'react'
import { fetchStudentDashboard, updateProfile } from '../../api/student'
import type { CurrentUser } from '../../api/types'
import { useCurrentUser } from '../../app/userContext'
import { LoadState } from '../../components/LoadState'
import { PageHeader } from '../../components/PageHeader'
import { useAsync } from '../../lib/useAsync'
import styles from './ProfilePage.module.css'

export function ProfilePage() {
  const { user, setUser } = useCurrentUser()
  const dashboard = useAsync(fetchStudentDashboard)

  if (!user || dashboard.status !== 'success') {
    return <LoadState state={user ? dashboard : { status: 'loading' }} what="профиль" />
  }

  return (
    <>
      <PageHeader
        id="profile-title"
        eyebrow={`Студент · ${dashboard.data.group.name}`}
        title="Профиль"
        subtitle="Данные участника практики"
      />
      <ProfileForm user={user} onSaved={setUser} />
    </>
  )
}

function ProfileForm({ user, onSaved }: { user: CurrentUser; onSaved: (user: CurrentUser) => void }) {
  const [fullName, setFullName] = useState(user.full_name)
  const [position, setPosition] = useState(user.position)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!fullName.trim() || !position.trim()) {
      setMessage({ ok: false, text: !fullName.trim() ? 'Укажите имя и фамилию.' : 'Укажите подпись профиля.' })
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      const saved = await updateProfile({ full_name: fullName.trim(), position: position.trim() })
      onSaved(saved)
      setFullName(saved.full_name)
      setPosition(saved.position)
      setMessage({ ok: true, text: 'Изменения сохранены.' })
    } catch (err) {
      // Введённые значения не сбрасываем, чтобы можно было повторить
      const reason = err instanceof Error ? err.message : 'неизвестная ошибка'
      setMessage({ ok: false, text: `Не удалось сохранить: ${reason}. Попробуйте ещё раз.` })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className={`panel ${styles.form}`} onSubmit={submit} noValidate>
      <label className={styles.label} htmlFor="profile-name">
        Имя и фамилия
      </label>
      <input
        id="profile-name"
        className={`field ${styles.input}`}
        autoComplete="name"
        maxLength={200}
        required
        aria-invalid={message?.ok === false && !fullName.trim() ? true : undefined}
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />

      <label className={styles.label} htmlFor="profile-position">
        Подпись профиля
      </label>
      <input
        id="profile-position"
        className={`field ${styles.input}`}
        maxLength={100}
        required
        aria-invalid={message?.ok === false && !position.trim() ? true : undefined}
        value={position}
        onChange={(e) => setPosition(e.target.value)}
      />

      {message && (
        <p className={message.ok ? styles.ok : 'field-error'} role={message.ok ? 'status' : 'alert'}>
          {message.text}
        </p>
      )}

      <button type="submit" className={`btn btn-primary ${styles.save}`} disabled={saving}>
        {saving ? 'Сохраняем…' : 'Сохранить изменения'}
      </button>
    </form>
  )
}
