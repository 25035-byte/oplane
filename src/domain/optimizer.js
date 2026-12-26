import { BREAK_SLOT, DAYS, SLOTS } from '../data/constants.js'
import { computeMetrics, overlaps } from './metrics.js'

function mulberry32(seed) {
  let a = seed >>> 0
  return function rng() {
    a += 0x6d2b79f5
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const preferredRoomType = (course) =>
  course.type === 'CM' ? 'Amphi' : course.type === 'TP' ? 'Labo' : 'Salle'

function buildItems(data, respectLocked) {
  const { courses, rooms, constraints, sessions } = data
  const courseMap = new Map(courses.map((c) => [c.id, c]))
  const locked = respectLocked ? sessions.filter((s) => s.locked) : []
  const free = sessions.filter((s) => !s.locked).map((s) => ({ ...s }))

  for (const k of constraints.filter((c) => c.type === 'fixed' && c.entityType === 'course')) {
    const course = courseMap.get(k.entityId)
    if (!course) continue
    const exists = [...locked, ...free].some((s) => s.courseId === course.id && s.day === k.day && s.startSlot === k.slot)
    if (!exists) {
      const room = rooms.find((r) => r.type === preferredRoomType(course)) ?? rooms[0]
      locked.push({
        id: `fixed-${course.id}-${k.id}`,
        courseId: course.id,
        teacherId: course.teacherId,
        roomId: room.id,
        groupIds: course.groupIds,
        day: k.day,
        startSlot: k.slot,
        duration: course.duration,
        locked: true,
        status: 'locked',
      })
    }
  }

  const required = []
  for (const course of courses) {
    const existing = [...locked, ...free].filter((s) => s.courseId === course.id).length
    const missing = Math.max(0, course.sessionsPerWeek - existing)
    for (let i = 0; i < missing; i += 1) {
      required.push({
        id: `gen-${course.id}-${Date.now()}-${i}-${Math.floor(Math.random() * 10000)}`,
        courseId: course.id,
        teacherId: course.teacherId,
        roomId: null,
        groupIds: course.groupIds,
        day: 0,
        startSlot: 0,
        duration: course.duration,
        locked: false,
        status: 'planned',
      })
    }
  }
  return { locked, items: [...free, ...required], courseMap }
}

function unavailabilityViolation(item, day, startSlot, constraints) {
  const check = (type, id) => constraints.some((k) =>
    k.type === 'unavailability' && k.entityType === type && k.entityId === id &&
    k.day === day && overlaps(startSlot, item.duration, k.slot, 1),
  )
  if (check('teacher', item.teacherId)) return true
  return item.groupIds.some((gid) => check('group', gid))
}

function placementCost(item, candidate, placed, locked, data, options, groupMap, courseMap) {
  const course = courseMap.get(item.courseId)
  const room = data.rooms.find((r) => r.id === candidate.roomId)
  const all = [...placed, ...locked].filter((s) => s.id !== item.id)
  const sameDay = all.filter((s) => s.day === candidate.day)
  const costWeights = options.objective === 'balanced'
    ? { mismatch: 12, gap: 6, balance: 4, late: 3, preference: 4, fit: 1 }
    : options.objective === 'max-utilization'
      ? { mismatch: 8, gap: 3, balance: 2, late: 2, preference: 2, fit: 5 }
      : { mismatch: 14, gap: 3, balance: 2, late: 2, preference: 2, fit: 1 }

  let cost = 0
  if (room && course && room.type !== preferredRoomType(course)) cost += costWeights.mismatch
  if (candidate.startSlot >= 8) cost += costWeights.late
  if (course?.type === 'CM' && candidate.startSlot >= 5) cost += 2

  const needed = item.groupIds.reduce((sum, gid) => sum + (groupMap.get(gid)?.size ?? 0), 0)
  if (room && room.capacity >= needed) {
    const slack = room.capacity - needed
    cost -= Math.max(0, 3 - slack / 60) * costWeights.fit * 0.4
  }

  for (const k of data.constraints) {
    if (k.type !== 'preference') continue
    const entityId = k.entityType === 'teacher' ? item.teacherId : k.entityType === 'room' ? candidate.roomId : null
    const matches = (k.entityType === 'group' && item.groupIds.includes(k.entityId)) || (entityId && entityId === k.entityId)
    if (matches && k.day === candidate.day && overlaps(candidate.startSlot, item.duration, k.slot, 1)) {
      cost -= costWeights.preference
    }
  }

  const relevant = sameDay.filter((s) =>
    s.teacherId === item.teacherId || s.roomId === candidate.roomId || s.groupIds.some((g) => item.groupIds.includes(g)),
  )
  const occupiedSlots = new Set()
  for (const s of relevant) {
    for (let t = s.startSlot; t < s.startSlot + s.duration; t += 1) occupiedSlots.add(t)
  }
  const min = Math.min(candidate.startSlot, ...relevant.map((s) => s.startSlot))
  const max = Math.max(candidate.startSlot + item.duration, ...relevant.map((s) => s.startSlot + s.duration))
  let gaps = 0
  for (let t = min; t < max; t += 1) {
    if (t === BREAK_SLOT) continue
    if (!occupiedSlots.has(t) && !(candidate.startSlot <= t && t < candidate.startSlot + item.duration)) gaps += 1
  }
  cost += gaps * costWeights.gap

  const dayHours = sameDay.filter((s) => s.teacherId === item.teacherId || s.groupIds.some((g) => item.groupIds.includes(g)))
    .reduce((sum, s) => sum + s.duration, 0)
  if (dayHours + item.duration > 6) cost += (dayHours + item.duration - 6) * costWeights.balance

  return cost
}

function feasibleCandidates(item, placed, locked, data, options, groupMap, courseMap, rng) {
  const needed = item.groupIds.reduce((sum, gid) => sum + (groupMap.get(gid)?.size ?? 0), 0)
  const lockedHours = locked.filter((s) => s.teacherId === item.teacherId).reduce((sum, s) => sum + s.duration, 0)
  const teacherMax = data.teachers.find((t) => t.id === item.teacherId)?.maxHours ?? 99
  const itemsToCheck = [...placed, ...locked].filter((s) => s.id !== item.id)
  const candidates = []

  for (const day of DAYS) {
    for (let startSlot = 0; startSlot + item.duration <= SLOTS.length; startSlot += 1) {
      let rangeValid = true
      for (let t = startSlot; t < startSlot + item.duration; t += 1) {
        if (SLOTS[t].break) rangeValid = false
      }
      if (!rangeValid) continue
      if (unavailabilityViolation(item, day.id, startSlot, data.constraints)) continue

      const overlapsAny = itemsToCheck.some((s) => s.day === day.id && overlaps(startSlot, item.duration, s.startSlot, s.duration) && (
        s.teacherId === item.teacherId ||
        s.groupIds.some((g) => item.groupIds.includes(g))
      ))
      if (overlapsAny) continue

      for (const room of data.rooms) {
        if (room.capacity < needed) continue
        if (itemsToCheck.some((s) => s.day === day.id && s.roomId === room.id && overlaps(startSlot, item.duration, s.startSlot, s.duration))) continue
        const teacherHours = lockedHours + placed.filter((s) => s.id !== item.id && s.teacherId === item.teacherId).reduce((sum, s) => sum + s.duration, 0) + item.duration
        if (teacherHours > teacherMax) continue
        const candidate = { day: day.id, startSlot, roomId: room.id }
        const cost = placementCost(item, candidate, placed, locked, data, options, groupMap, courseMap) + rng() * 1.2
        candidates.push({ ...candidate, cost })
      }
    }
  }
  candidates.sort((a, b) => a.cost - b.cost)
  return candidates
}

export function optimizeSchedule(data, options = {}) {
  const config = {
    objective: options.objective ?? 'balanced',
    maxIterations: options.maxIterations ?? 160,
    seed: options.seed ?? 42,
    respectLocked: options.respectLocked ?? true,
  }
  const started = Date.now()
  const rng = mulberry32(config.seed)
  const groupMap = new Map(data.groups.map((g) => [g.id, g]))
  const courses = new Map(data.courses.map((c) => [c.id, c]))
  const before = computeMetrics(data.sessions, data)
  const { locked, items } = buildItems(data, config.respectLocked)

  const initialDomains = items.map((item) => ({
    item,
    domain: feasibleCandidates(item, [], locked, data, config, groupMap, courses, rng),
  }))
  initialDomains.sort((a, b) =>
    a.domain.length - b.domain.length ||
    (courses.get(a.item.courseId)?.priority ?? 3) - (courses.get(b.item.courseId)?.priority ?? 3) ||
    b.item.duration - a.item.duration,
  )

  const placed = []
  const unplaced = []
  for (const { item } of initialDomains) {
    const dynamic = feasibleCandidates(item, placed, locked, data, config, groupMap, courses, rng)
    const choice = dynamic[0]
    if (choice) {
      placed.push({ ...item, day: choice.day, startSlot: choice.startSlot, roomId: choice.roomId, locked: false, status: 'optimized' })
    } else {
      unplaced.push(item)
    }
  }

  const totalCost = (list) =>
    list.reduce((sum, s) => sum + placementCost(s, { day: s.day, startSlot: s.startSlot, roomId: s.roomId }, list, locked, data, config, groupMap, courses), 0)

  const convergence = [{ iteration: 0, score: computeMetrics([...locked, ...placed], data).score, cost: Math.round(totalCost(placed)) }]
  let currentCost = totalCost(placed)
  let bestCost = currentCost
  let bestPlaced = placed.map((s) => ({ ...s }))
  let accepted = 0

  for (let iteration = 1; iteration <= config.maxIterations; iteration += 1) {
    if (placed.length === 0) break
    const idx = Math.floor(rng() * placed.length)
    const item = placed[idx]
    const others = placed.filter((s) => s.id !== item.id)
    const oldCost = placementCost(item, { day: item.day, startSlot: item.startSlot, roomId: item.roomId }, others, locked, data, config, groupMap, courses)
    const optionsList = feasibleCandidates(item, others, locked, data, config, groupMap, courses, rng)
    const choice = optionsList[0]
    if (choice && choice.cost < oldCost - 0.05) {
      placed[idx] = { ...item, day: choice.day, startSlot: choice.startSlot, roomId: choice.roomId }
      currentCost = totalCost(placed)
      accepted += 1
      if (currentCost < bestCost - 0.01) {
        bestCost = currentCost
        bestPlaced = placed.map((s) => ({ ...s }))
      }
    }
    if (iteration % Math.max(1, Math.floor(config.maxIterations / 20)) === 0) {
      convergence.push({ iteration, score: computeMetrics([...locked, ...placed], data).score, cost: Math.round(currentCost) })
    }
  }
  placed.splice(0, placed.length, ...bestPlaced)

  const resultSessions = [...locked, ...placed]
  const after = computeMetrics(resultSessions, data)
  const improved = after.score >= before.score && after.hardConflicts <= before.hardConflicts
  const finalSessions = improved ? resultSessions : data.sessions

  return {
    sessions: finalSessions,
    objective: config.objective,
    algorithm: 'MRV + Recherche locale pondérée',
    durationMs: Date.now() - started,
    iterations: config.maxIterations,
    acceptedMoves: accepted,
    unplacedCount: unplaced.length,
    before,
    after: improved ? after : before,
    convergence,
    improvements: {
      conflictsResolved: before.hardConflicts - after.hardConflicts,
      utilizationDelta: Math.round((after.roomUtilization - before.roomUtilization) * 10) / 10,
      scoreDelta: after.score - before.score,
      softDelta: before.softPenalty - after.softPenalty,
    },
    success: improved && after.hardConflicts === 0,
  }
}
