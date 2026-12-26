import { BREAK_SLOT, DAYS, SLOTS } from '../data/constants.js'

export const overlaps = (aStart, aDuration, bStart, bDuration) =>
  aStart < bStart + bDuration && bStart < aStart + aDuration

const entityIdOf = (session, entityType) => {
  if (entityType === 'teacher') return session.teacherId
  if (entityType === 'room') return session.roomId
  return null
}

export function detectConflicts(sessions, data) {
  const { teachers, rooms, groups, courses, constraints } = data
  const teacherMap = new Map(teachers.map((t) => [t.id, t]))
  const roomMap = new Map(rooms.map((r) => [r.id, r]))
  const groupMap = new Map(groups.map((g) => [g.id, g]))
  const courseMap = new Map(courses.map((c) => [c.id, c]))
  const conflicts = []

  for (let i = 0; i < sessions.length; i += 1) {
    const a = sessions[i]
    const course = courseMap.get(a.courseId)
    if (a.startSlot < 0 || a.startSlot + a.duration > SLOTS.length) {
      conflicts.push({ id: `bounds-${a.id}`, type: 'bounds', severity: 'hard', sessionIds: [a.id], day: a.day, message: 'Créneau hors limites' })
    }
    if (a.startSlot <= BREAK_SLOT && a.startSlot + a.duration > BREAK_SLOT) {
      conflicts.push({ id: `break-${a.id}`, type: 'break', severity: 'hard', sessionIds: [a.id], day: a.day, message: 'Chevauchement avec la pause' })
    }
    const room = roomMap.get(a.roomId)
    const requiredCapacity = a.groupIds.reduce((sum, id) => sum + (groupMap.get(id)?.size ?? 0), 0)
    if (room && requiredCapacity > room.capacity) {
      conflicts.push({ id: `capacity-${a.id}`, type: 'capacity', severity: 'hard', sessionIds: [a.id], day: a.day, message: `Capacité insuffisante (${requiredCapacity} > ${room.capacity})` })
    }
    const teacher = teacherMap.get(a.teacherId)
    if (teacher) {
      const hours = sessions.filter((s) => s.teacherId === a.teacherId).reduce((sum, s) => sum + s.duration, 0)
      if (hours > teacher.maxHours && !conflicts.some((c) => c.type === 'workload' && c.entityId === teacher.id)) {
        conflicts.push({ id: `workload-${teacher.id}`, type: 'workload', severity: 'hard', entityId: teacher.id, sessionIds: [a.id], day: a.day, message: `${teacher.name} dépasse son quota (${hours}h / ${teacher.maxHours}h)` })
      }
    }
    for (const k of constraints) {
      if (k.type !== 'unavailability') continue
      const entity = entityIdOf(a, k.entityType)
      if (k.entityType === 'course' ? k.entityId === a.courseId : entity === k.entityId) {
        if (k.day === a.day && overlaps(a.startSlot, a.duration, k.slot, 1)) {
          conflicts.push({ id: `constraint-${a.id}-${k.id}`, type: 'constraint', severity: 'hard', sessionIds: [a.id], day: a.day, message: `Indisponibilité : ${k.label || 'constraint'}` })
        }
      }
    }
    for (let j = i + 1; j < sessions.length; j += 1) {
      const b = sessions[j]
      if (a.day !== b.day || !overlaps(a.startSlot, a.duration, b.startSlot, b.duration)) continue
      const labelA = course?.code ?? 'Séance'
      const labelB = courseMap.get(b.courseId)?.code ?? 'Séance'
      if (a.teacherId === b.teacherId) {
        conflicts.push({ id: `teacher-${a.id}-${b.id}`, type: 'teacher', severity: 'hard', sessionIds: [a.id, b.id], day: a.day, message: `Conflit enseignant : ${teacherMap.get(a.teacherId)?.name ?? a.teacherId} (${labelA} / ${labelB})` })
      }
      if (a.roomId === b.roomId) {
        conflicts.push({ id: `room-${a.id}-${b.id}`, type: 'room', severity: 'hard', sessionIds: [a.id, b.id], day: a.day, message: `Conflit salle : ${roomMap.get(a.roomId)?.name ?? a.roomId}` })
      }
      const shared = a.groupIds.filter((g) => b.groupIds.includes(g))
      if (shared.length > 0) {
        conflicts.push({ id: `group-${a.id}-${b.id}`, type: 'group', severity: 'hard', sessionIds: [a.id, b.id], day: a.day, message: `Conflit groupe : ${shared.map((g) => groupMap.get(g)?.name ?? g).join(', ')}` })
      }
    }
  }
  return conflicts
}

export function softPenalty(sessions, data) {
  const { courses, constraints } = data
  const courseMap = new Map(courses.map((c) => [c.id, c]))
  let penalty = 0
  for (const s of sessions) {
    const course = courseMap.get(s.courseId)
    if (!course) continue
    const preferred = course.type === 'CM' ? 'Amphi' : course.type === 'TP' ? 'Labo' : 'Salle'
    const room = data.rooms.find((r) => r.id === s.roomId)
    if (room && room.type !== preferred) penalty += 8
    if (course.type === 'CM' && s.startSlot >= 5) penalty += 2
    if (s.startSlot >= 8) penalty += 2
    for (const k of constraints) {
      if (k.type !== 'preference') continue
      const entity = k.entityType === 'teacher' ? s.teacherId : k.entityType === 'room' ? s.roomId : null
      if (entity === k.entityId && k.day === s.day && s.startSlot <= k.slot && k.slot < s.startSlot + s.duration) {
        penalty -= 3
      }
    }
    const sameDay = sessions.filter((o) => o.id !== s.id && o.day === s.day && (o.teacherId === s.teacherId || o.groupIds.some((g) => s.groupIds.includes(g))))
    const slots = new Set()
    for (const o of sameDay) {
      for (let t = o.startSlot; t < o.startSlot + o.duration; t += 1) slots.add(t)
    }
    let gaps = 0
    const min = Math.min(s.startSlot, ...sameDay.map((o) => o.startSlot))
    const max = Math.max(s.startSlot + s.duration, ...sameDay.map((o) => o.startSlot + o.duration))
    for (let t = min; t < max; t += 1) {
      if (t !== BREAK_SLOT && !slots.has(t) && !(s.startSlot <= t && t < s.startSlot + s.duration)) gaps += 1
    }
    penalty += gaps * 4
  }
  return Math.max(0, Math.round(penalty))
}

export function computeMetrics(sessions, data) {
  const conflicts = detectConflicts(sessions, data)
  const hardConflicts = conflicts.filter((c) => c.severity === 'hard').length
  const soft = softPenalty(sessions, data)
  const teachingHours = sessions.reduce((sum, s) => sum + s.duration, 0)
  const usableSlots = SLOTS.filter((s) => !s.break).length
  const capacity = data.rooms.length * usableSlots * DAYS.length
  const roomUtilization = capacity ? Math.round((teachingHours / capacity) * 1000) / 10 : 0
  const score = Math.max(0, Math.min(100, Math.round(100 - hardConflicts * 12 - soft * 0.4)))
  const dailyLoad = DAYS.map((d) => ({
    day: d.short,
    label: d.label,
    hours: sessions.filter((s) => s.day === d.id).reduce((sum, s) => sum + s.duration, 0),
    sessions: sessions.filter((s) => s.day === d.id).length,
  }))
  const roomLoad = data.rooms.map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    hours: sessions.filter((s) => s.roomId === r.id).reduce((sum, s) => sum + s.duration, 0),
    utilization: Math.round((sessions.filter((s) => s.roomId === r.id).reduce((sum, s) => sum + s.duration, 0) / (usableSlots * DAYS.length)) * 100),
  }))
  const teacherLoad = data.teachers.map((t) => ({
    id: t.id,
    name: t.name,
    hours: sessions.filter((s) => s.teacherId === t.id).reduce((sum, s) => sum + s.duration, 0),
    maxHours: t.maxHours,
  }))
  return {
    totalSessions: sessions.length,
    teachingHours,
    hardConflicts,
    conflicts,
    softPenalty: soft,
    roomUtilization,
    score,
    dailyLoad,
    roomLoad,
    teacherLoad,
  }
}

export function getAvailability(data, entityType, entityId, day, slot, sessions = data.sessions) {
  const active = sessions.filter(
    (s) => s.day === day && s.startSlot <= slot && slot < s.startSlot + s.duration,
  )
  const busy = active.filter((s) =>
    entityType === 'teacher' ? s.teacherId === entityId : entityType === 'room' ? s.roomId === entityId : s.groupIds.includes(entityId),
  )
  if (busy.length > 0) {
    const s = busy[0]
    return {
      status: s.status === 'optimized' ? 'optimized' : s.locked ? 'locked' : 'occupied',
      label: s.locked ? 'Verrouillé' : s.status === 'optimized' ? 'Optimisé' : 'Occupé',
      session: s,
    }
  }
  const blocked = data.constraints.find(
    (k) => k.type === 'unavailability' && k.day === day && k.slot === slot &&
      k.entityType === entityType && k.entityId === entityId,
  )
  if (blocked) return { status: 'occupied', label: blocked.label || 'Indisponible', constraint: blocked }
  return { status: 'available', label: 'Disponible' }
}
