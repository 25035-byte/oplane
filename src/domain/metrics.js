import { BREAK_SLOT, DAYS, SLOTS } from '../data/constants.js'

export const overlaps = (aStart, aDuration, bStart, bDuration) =>
  aStart < bStart + bDuration && bStart < aStart + aDuration

export function detectConflicts(sessions, data) {
  const { teachers, rooms, groups, courses } = data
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

export function computeMetrics(sessions, data) {
  const conflicts = detectConflicts(sessions, data)
  const hardConflicts = conflicts.length
  const teachingHours = sessions.reduce((sum, s) => sum + s.duration, 0)
  const usableSlots = SLOTS.filter((s) => !s.break).length
  const capacity = data.rooms.length * usableSlots * DAYS.length
  const roomUtilization = capacity ? Math.round((teachingHours / capacity) * 1000) / 10 : 0
  const score = Math.max(0, Math.min(100, Math.round(100 - hardConflicts * 12)))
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
    roomUtilization,
    score,
    dailyLoad,
    roomLoad,
    teacherLoad,
  }
}

export function getAvailability(data, entityType, entityId, day, slot, sessions = data.sessions) {
  const busy = sessions.filter(
    (s) => s.day === day && s.startSlot <= slot && slot < s.startSlot + s.duration &&
      (entityType === 'teacher' ? s.teacherId === entityId : entityType === 'room' ? s.roomId === entityId : s.groupIds.includes(entityId)),
  )
  if (busy.length > 0) return { status: 'occupied', label: 'Occupé', session: busy[0] }
  return { status: 'available', label: 'Disponible' }
}
