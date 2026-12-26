import { useEffect, useMemo } from 'react'

import { useForm } from 'react-hook-form'
import { AlertTriangle, Lock, Trash2 } from 'lucide-react'
import { DAYS, SLOTS } from '../../data/constants.js'
import { detectConflicts } from '../../domain/metrics.js'
import { Button } from '../ui/Primitives.jsx'
import { Modal } from '../ui/Modal.jsx'

export function SessionModal({ open, onClose, data, sessions, session, initialSlot, onSave, onDelete, onToggleLock }) {
  const defaults = useMemo(() => ({
    courseId: session?.courseId ?? data.courses[0]?.id ?? '',
    roomId: session?.roomId ?? data.rooms[0]?.id ?? '',
    teacherId: session?.teacherId ?? '',
    day: session?.day ?? initialSlot?.day ?? 0,
    startSlot: session?.startSlot ?? initialSlot?.slot ?? 0,
    duration: session?.duration ?? 2,
    locked: session?.locked ?? false,
  }), [session, initialSlot, data.courses, data.rooms])

  const { register, watch, reset, handleSubmit } = useForm({ defaultValues: defaults })

  useEffect(() => {
    if (open) reset(defaults)
  }, [open, defaults, reset])

  const courseId = watch('courseId')
  const course = data.courses.find((c) => c.id === courseId)
  useEffect(() => {
    if (open && course && !session) {
      reset((prev) => ({ ...prev, teacherId: course.teacherId, duration: course.duration }))
    }
  }, [open, course, session, reset])

  const values = watch()
  const previewConflicts = useMemo(() => {
    if (!open) return []
    const candidate = {
      id: session?.id ?? 'preview',
      courseId: values.courseId,
      teacherId: values.teacherId || course?.teacherId,
      roomId: values.roomId,
      groupIds: course?.groupIds ?? [],
      day: Number(values.day),
      startSlot: Number(values.startSlot),
      duration: Number(values.duration),
      locked: Boolean(values.locked),
      status: values.locked ? 'locked' : 'planned',
    }
    const others = sessions.filter((s) => s.id !== session?.id)
    return detectConflicts([...others, candidate], data).filter((c) => c.sessionIds.includes('preview'))
  }, [open, values, course, sessions, data, session?.id])

  const submit = (form) => {
    const selectedCourse = data.courses.find((c) => c.id === form.courseId)
    onSave({
      id: session?.id,
      courseId: form.courseId,
      teacherId: form.teacherId || selectedCourse?.teacherId,
      roomId: form.roomId,
      groupIds: selectedCourse?.groupIds ?? [],
      day: Number(form.day),
      startSlot: Number(form.startSlot),
      duration: Number(form.duration),
      locked: Boolean(form.locked),
      status: form.locked ? 'locked' : 'planned',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={session ? 'Modifier la séance' : 'Nouvelle séance'}
      subtitle={session ? 'Ajustez le créneau, la salle ou l’enseignant' : 'Planifiez un créneau dans l’emploi du temps'}
      footer={
        <>
          {session?.locked != null && (
            <Button type="button" variant="secondary" onClick={() => { onToggleLock(session.id); onClose() }}>
              <Lock size={14} /> {session.locked ? 'Déverrouiller' : 'Verrouiller'}
            </Button>
          )}
          {session && <Button type="button" variant="danger" className="mr-auto" onClick={() => { onDelete(session.id); onClose() }}><Trash2 size={14} /> Supprimer</Button>}
          <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" form="session-form" variant="primary">{session ? 'Enregistrer' : 'Ajouter'}</Button>
        </>
      }
    >
      <form id="session-form" onSubmit={handleSubmit(submit)} className="space-y-4">
        <div>
          <label className="label">Cours</label>
          <select className="input" {...register('courseId')}>
            {data.courses.map((c) => (
              <option key={c.id} value={c.id}>{c.code} — {c.name} ({c.type})</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Enseignant</label>
            <select className="input" {...register('teacherId')}>
              {data.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Salle</label>
            <select className="input" {...register('roomId')}>
              {data.rooms.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.capacity} pl.</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Jour</label>
            <select className="input" {...register('day')}>
              {DAYS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Début</label>
            <select className="input" {...register('startSlot')}>
              {SLOTS.filter((s) => !s.break).map((s) => <option key={s.id} value={s.id}>{s.start}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Durée</label>
            <select className="input" {...register('duration')}>
              <option value={1}>1 heure</option>
              <option value={2}>2 heures</option>
            </select>
          </div>
        </div>

        {course && (
          <div className="flex flex-wrap gap-1.5">
            {course.groupIds.map((gid) => {
              const g = data.groups.find((x) => x.id === gid)
              return <span key={gid} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">{g?.name} · {g?.size} ét.</span>
            })}
          </div>
        )}

        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500" {...register('locked')} />
          Verrouiller ce créneau (contrainte fixe pour l'optimiseur)
        </label>

        {previewConflicts.length > 0 && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-700"><AlertTriangle size={14} /> {previewConflicts.length} conflit{previewConflicts.length > 1 ? 's' : ''} détecté{previewConflicts.length > 1 ? 's' : ''}</p>
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px] text-rose-700">
              {previewConflicts.map((c) => <li key={c.id}>{c.message}</li>)}
            </ul>
          </div>
        )}
      </form>
    </Modal>
  )
}
