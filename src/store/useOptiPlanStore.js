import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { initialData } from '../data/seed.js'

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
    (set) => ({
      data: clone(initialData),

      addSession: (session) => set((state) => ({
        data: { ...state.data, sessions: [...state.data.sessions, { ...session, id: session.id || uid('s') }] },
      })),
      updateSession: (id, patch) => set((state) => ({
        data: { ...state.data, sessions: state.data.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)) },
      })),
      removeSession: (id) => set((state) => ({
        data: { ...state.data, sessions: state.data.sessions.filter((s) => s.id !== id) },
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

      updateSettings: (patch) => set((state) => ({
        data: { ...state.data, settings: { ...state.data.settings, ...patch } },
      })),

      resetData: () => set({ data: clone(initialData) }),
      importData: (json) => {
        if (!json || !Array.isArray(json.sessions) || !Array.isArray(json.rooms)) return false
        set({ data: { ...clone(initialData), ...json } })
        return true
      },
    }),
    { name: 'optiplan-store-v2', partialize: (state) => ({ data: state.data }) },
  ),
)
