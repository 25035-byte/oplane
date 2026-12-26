import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { initialData } from '../data/seed.js'
import { optimizeSchedule } from '../domain/optimizer.js'

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
const clone = (value) => JSON.parse(JSON.stringify(value))

const collectionOf = (key) => ({
  add: (set) => (item) => set((state) => ({
    data: { ...state.data, [key]: [...state.data[key], { ...item, id: item.id || uid(key[0]) }] },
  })),
  update: (set) => (id, patch) => set((state) => ({
    data: { ...state.data, [key]: state.data[key].map((item) => (item.id === id ? { ...item, ...patch } : item)) },
  })),
  remove: (set) => (id) => set((state) => ({
    data: {
      ...state.data,
      [key]: state.data[key].filter((item) => item.id !== id),
      ...(key === 'rooms' ? { sessions: state.data.sessions.filter((s) => s.roomId !== id) } : {}),
      ...(key === 'teachers' ? { courses: state.data.courses.filter((c) => c.teacherId !== id) } : {}),
      ...(key === 'groups' ? { courses: state.data.courses.filter((c) => !c.groupIds.includes(id)) } : {}),
    },
  })),
})

export const useOptiPlanStore = create()(
  persist(
    (set, get) => ({
      data: clone(initialData),
      lastResult: null,

      addSession: (session) => set((state) => ({
        data: { ...state.data, sessions: [...state.data.sessions, { ...session, id: session.id || uid('s') }] },
      })),
      updateSession: (id, patch) => set((state) => ({
        data: { ...state.data, sessions: state.data.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)) },
      })),
      removeSession: (id) => set((state) => ({
        data: { ...state.data, sessions: state.data.sessions.filter((s) => s.id !== id) },
      })),
      toggleSessionLock: (id) => set((state) => ({
        data: {
          ...state.data,
          sessions: state.data.sessions.map((s) =>
            s.id === id ? { ...s, locked: !s.locked, status: !s.locked ? 'locked' : 'planned' } : s,
          ),
        },
      })),
      clearOptimizationFlags: () => set((state) => ({
        data: {
          ...state.data,
          sessions: state.data.sessions.map((s) => (s.status === 'optimized' ? { ...s, status: 'planned' } : s)),
        },
      })),

      addRoom: collectionOf('rooms').add(set),
      updateRoom: collectionOf('rooms').update(set),
      removeRoom: collectionOf('rooms').remove(set),
      addTeacher: collectionOf('teachers').add(set),
      updateTeacher: collectionOf('teachers').update(set),
      removeTeacher: collectionOf('teachers').remove(set),
      addGroup: collectionOf('groups').add(set),
      updateGroup: collectionOf('groups').update(set),
      removeGroup: collectionOf('groups').remove(set),
      addCourse: collectionOf('courses').add(set),
      updateCourse: collectionOf('courses').update(set),
      removeCourse: (id) => set((state) => ({
        data: {
          ...state.data,
          courses: state.data.courses.filter((c) => c.id !== id),
          sessions: state.data.sessions.filter((s) => s.courseId !== id),
        },
      })),
      addConstraint: collectionOf('constraints').add(set),
      updateConstraint: collectionOf('constraints').update(set),
      removeConstraint: collectionOf('constraints').remove(set),

      updateSettings: (patch) => set((state) => ({
        data: { ...state.data, settings: { ...state.data.settings, ...patch } },
      })),

      runOptimization: (options = {}) => {
        const data = get().data
        const result = optimizeSchedule(data, options)
        if (!result.success) return result
        const entry = {
          id: uid('h'),
          date: new Date().toISOString(),
          objective: options.objectiveLabel ?? 'Optimisation globale',
          before: result.before.hardConflicts,
          after: result.after.hardConflicts,
          utilization: result.after.roomUtilization,
          score: result.after.score,
          durationMs: result.durationMs,
          algorithm: result.algorithm,
          status: 'completed',
        }
        set((state) => ({
          data: {
            ...state.data,
            sessions: result.sessions,
            history: [entry, ...state.data.history].slice(0, 30),
            settings: { ...state.data.settings, lastOptimizedAt: entry.date },
          },
          lastResult: result,
        }))
        return result
      },

      resetData: () => set({ data: clone(initialData), lastResult: null }),
      importData: (json) => {
        if (!json || !Array.isArray(json.sessions) || !Array.isArray(json.rooms)) return false
        set({ data: { ...clone(initialData), ...json }, lastResult: null })
        return true
      },
    }),
    { name: 'optiplan-store-v1', partialize: (state) => ({ data: state.data }) },
  ),
)
