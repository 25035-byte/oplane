import { AlertTriangle, Lock, Sparkles } from 'lucide-react'
import { BREAK_SLOT, DAYS, SLOT_HEIGHT, SLOTS, STATUS_META } from '../../data/constants.js'
import { getAvailability } from '../../domain/metrics.js'
import { cn } from '../../utils/format.js'

const typeStyles = {
  CM: 'bg-blue-50/95 border-blue-200/90 border-l-brand-500 text-blue-900',
  TD: 'bg-emerald-50/95 border-emerald-200/90 border-l-emerald-500 text-emerald-900',
  TP: 'bg-violet-50/95 border-violet-200/90 border-l-violet-500 text-violet-900',
}

export function AvailabilityLegend({ className }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-3 text-[11px] text-slate-500', className)}>
      {Object.entries(STATUS_META).map(([key, meta]) => (
        <span key={key} className="inline-flex items-center gap-1.5">
          <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
          {meta.label}
        </span>
      ))}
    </div>
  )
}

export function WeeklyGrid({
  data,
  sessions,
  conflictIds = new Set(),
  filters = {},
  onSessionClick,
  onEmptySlotClick,
  compact = false,
  showAvailability = true,
}) {
  const rowHeight = compact ? 42 : SLOT_HEIGHT
  const height = SLOTS.length * rowHeight
  const columns = `64px repeat(${DAYS.length}, minmax(0, 1fr))`
  const courseMap = new Map(data.courses.map((c) => [c.id, c]))
  const roomMap = new Map(data.rooms.map((r) => [r.id, r]))
  const teacherMap = new Map(data.teachers.map((t) => [t.id, t]))

  const target = filters.teacherId
    ? { entityType: 'teacher', entityId: filters.teacherId }
    : filters.roomId
      ? { entityType: 'room', entityId: filters.roomId }
      : filters.groupId
        ? { entityType: 'group', entityId: filters.groupId }
        : null

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[740px]">
        <div className="grid border-b border-slate-200 bg-slate-50/70" style={{ gridTemplateColumns: columns }}>
          <div className="flex items-center justify-center border-r border-slate-100 py-2.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
            Heure
          </div>
          {DAYS.map((day) => {
            const daySessions = sessions.filter((s) => s.day === day.id)
            const hours = daySessions.reduce((sum, s) => sum + s.duration, 0)
            return (
              <div key={day.id} className="border-l border-slate-100 px-3 py-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-navy-800">{day.label}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 border border-slate-200/70">
                    {hours}h
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid" style={{ gridTemplateColumns: columns }}>
          <div className="relative border-r border-slate-100 bg-slate-50/40" style={{ height }}>
            {SLOTS.map((slot) => (
              <div
                key={slot.id}
                className={cn('absolute left-0 right-0 border-b border-slate-100 pr-2 text-right', slot.break && 'bg-slate-100/60')}
                style={{ top: slot.id * rowHeight, height: rowHeight }}
              >
                <span className="relative -top-1.5 text-[10px] font-medium tabular-nums text-slate-400">{slot.start}</span>
                {slot.break && <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[9px] font-medium text-slate-400">Pause</span>}
              </div>
            ))}
          </div>

          {DAYS.map((day) => (
            <div key={day.id} className="relative border-l border-slate-100" style={{ height }}>
              {SLOTS.map((slot) => {
                const availability = showAvailability
                  ? (target
                      ? getAvailability(data, target.entityType, target.entityId, day.id, slot.id, sessions)
                      : sessions.some((s) => s.day === day.id && s.startSlot <= slot.id && slot.id < s.startSlot + s.duration)
                        ? { status: 'occupied', label: 'Occupé' }
                        : { status: 'available', label: 'Disponible' })
                  : null
                const meta = availability ? STATUS_META[availability.status] : null
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => onEmptySlotClick?.(day.id, slot.id)}
                    title={availability ? `${day.label} ${slot.start} — ${availability.label}` : `${day.label} ${slot.start}`}
                    className={cn(
                      'absolute left-0 right-0 border-b border-slate-100 text-left transition-colors',
                      slot.break ? 'bg-slate-50/90' : 'hover:bg-blue-50/40',
                    )}
                    style={{ top: slot.id * rowHeight, height: rowHeight }}
                  >
                    {meta && slot.id !== BREAK_SLOT && (
                      <span className={cn('absolute right-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full opacity-75', meta.dot)} />
                    )}
                    {slot.break && !compact && (
                      <span className="ml-3 text-[10px] text-slate-400">Pause déjeuner</span>
                    )}
                  </button>
                )
              })}

              {sessions
                .filter((s) => s.day === day.id)
                .map((session) => {
                  const course = courseMap.get(session.courseId)
                  const room = roomMap.get(session.roomId)
                  const teacher = teacherMap.get(session.teacherId)
                  const hasConflict = conflictIds.has(session.id)
                  return (
                    <button
                      key={session.id}
                      type="button"
                      onClick={() => onSessionClick?.(session)}
                      title={course ? `${course.name} · ${room?.name ?? ''} · ${teacher?.name ?? ''}` : 'Séance'}
                      className={cn(
                        'absolute left-1 right-1 z-10 flex flex-col justify-between overflow-hidden rounded-md border border-l-[3px] px-2 py-1 text-left shadow-sm transition-all hover:shadow-md hover:brightness-[0.99]',
                        hasConflict
                          ? 'border-rose-300 border-l-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-300'
                          : typeStyles[course?.type] ?? typeStyles.TD,
                      )}
                      style={{
                        top: session.startSlot * rowHeight + 2,
                        height: session.duration * rowHeight - 4,
                      }}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="truncate text-[11px] font-semibold leading-tight">{course?.name ?? 'Séance'}</span>
                        <span className="flex shrink-0 items-center gap-0.5">
                          {hasConflict && <AlertTriangle size={11} className="text-rose-600" />}
                          {session.locked && <Lock size={10} className="text-amber-600" />}
                          {session.status === 'optimized' && !hasConflict && <Sparkles size={10} className="text-indigo-500" />}
                        </span>
                      </div>
                      {(!compact || session.duration > 1) && (
                        <div className="flex items-center gap-1.5 truncate text-[10px] opacity-80">
                          <span className="rounded bg-white/70 px-1 py-px font-semibold">{course?.type}</span>
                          <span className="truncate">{room?.name ?? '—'}</span>
                        </div>
                      )}
                      {!compact && session.duration > 1 && (
                        <span className="truncate text-[10px] opacity-70">{teacher?.name.replace(/^(Pr\.|Dr\.|M\.)\s*/, '')}</span>
                      )}
                    </button>
                  )
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
