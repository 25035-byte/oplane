export const seedRooms = [
  { id: 'r1', name: 'Amphi A', type: 'Amphi', capacity: 180, building: 'Bâtiment A', equipment: ['Vidéoprojecteur', 'Micro', 'Tableau'] },
  { id: 'r2', name: 'Amphi B', type: 'Amphi', capacity: 120, building: 'Bâtiment A', equipment: ['Vidéoprojecteur', 'Tableau'] },
  { id: 'r3', name: 'Salle 101', type: 'Salle', capacity: 48, building: 'Bâtiment B', equipment: ['Tableau', 'Vidéoprojecteur'] },
  { id: 'r4', name: 'Salle 102', type: 'Salle', capacity: 48, building: 'Bâtiment B', equipment: ['Tableau'] },
  { id: 'r5', name: 'Salle 203', type: 'Salle', capacity: 36, building: 'Bâtiment B', equipment: ['Tableau'] },
  { id: 'r6', name: 'Labo Informatique 1', type: 'Labo', capacity: 30, building: 'Bâtiment C', equipment: ['PC × 30', 'Réseau', 'Vidéoprojecteur'] },
  { id: 'r7', name: 'Labo Sciences', type: 'Labo', capacity: 30, building: 'Bâtiment C', equipment: ['Paillasses', 'Matériel TP'] },
]

export const seedTeachers = [
  { id: 't1', name: 'Pr. Ahmed Ould Mohamed', department: 'Informatique', maxHours: 14, color: '#2563eb' },
  { id: 't2', name: 'Dr. Mariem Mint Cheikh', department: 'Mathématiques', maxHours: 12, color: '#7c3aed' },
  { id: 't3', name: 'Pr. Mohamed Ould Brahim', department: 'Physique', maxHours: 12, color: '#0891b2' },
  { id: 't4', name: 'Dr. Fatou Mint Ali', department: 'Langues', maxHours: 12, color: '#059669' },
  { id: 't5', name: 'Dr. Sidi Ould Ahmed', department: 'Économie', maxHours: 10, color: '#d97706' },
  { id: 't6', name: 'M. Abdellahi Ould Said', department: 'Informatique', maxHours: 14, color: '#4f46e5' },
  { id: 't7', name: 'Dr. Aicha Mint Salim', department: 'Chimie', maxHours: 10, color: '#db2777' },
  { id: 't8', name: 'M. Brahim Ould Teguedi', department: 'Droit', maxHours: 10, color: '#64748b' },
]

export const seedGroups = [
  { id: 'g1', name: 'L1 Informatique', level: 'L1', size: 42, program: 'Informatique' },
  { id: 'g2', name: 'L2 Informatique', level: 'L2', size: 38, program: 'Informatique' },
  { id: 'g3', name: 'L3 Informatique', level: 'L3', size: 32, program: 'Informatique' },
  { id: 'g4', name: 'L1 Mathématiques', level: 'L1', size: 46, program: 'Mathématiques' },
  { id: 'g5', name: 'L2 Économie', level: 'L2', size: 40, program: 'Économie' },
  { id: 'g6', name: 'M1 Data Science', level: 'M1', size: 26, program: 'Data Science' },
]

export const seedCourses = [
  { id: 'c1', code: 'INF101', name: 'Algorithmique', teacherId: 't1', groupIds: ['g1'], type: 'CM', duration: 2, sessionsPerWeek: 2, priority: 1 },
  { id: 'c2', code: 'INF101', name: 'Algorithmique (TD)', teacherId: 't6', groupIds: ['g1'], type: 'TD', duration: 2, sessionsPerWeek: 1, priority: 2 },
  { id: 'c3', code: 'INF102', name: 'Programmation Python', teacherId: 't6', groupIds: ['g1'], type: 'TP', duration: 2, sessionsPerWeek: 1, priority: 1 },
  { id: 'c4', code: 'MAT101', name: 'Algèbre Linéaire', teacherId: 't2', groupIds: ['g4'], type: 'CM', duration: 2, sessionsPerWeek: 2, priority: 1 },
  { id: 'c5', code: 'MAT101', name: 'Algèbre Linéaire (TD)', teacherId: 't2', groupIds: ['g4'], type: 'TD', duration: 1, sessionsPerWeek: 1, priority: 3 },
  { id: 'c6', code: 'MAT301', name: 'Analyse Numérique', teacherId: 't2', groupIds: ['g3'], type: 'CM', duration: 2, sessionsPerWeek: 1, priority: 2 },
  { id: 'c7', code: 'PHY101', name: 'Physique Générale', teacherId: 't3', groupIds: ['g4'], type: 'CM', duration: 2, sessionsPerWeek: 2, priority: 1 },
  { id: 'c8', code: 'PHY101', name: 'Physique (TP)', teacherId: 't3', groupIds: ['g4'], type: 'TP', duration: 2, sessionsPerWeek: 1, priority: 2 },
  { id: 'c9', code: 'ANG101', name: 'Anglais Technique', teacherId: 't4', groupIds: ['g1', 'g2'], type: 'TD', duration: 2, sessionsPerWeek: 1, priority: 3 },
  { id: 'c10', code: 'ANG201', name: 'Anglais Académique', teacherId: 't4', groupIds: ['g5'], type: 'TD', duration: 2, sessionsPerWeek: 1, priority: 3 },
  { id: 'c11', code: 'ECO201', name: 'Microéconomie', teacherId: 't5', groupIds: ['g5'], type: 'CM', duration: 2, sessionsPerWeek: 2, priority: 1 },
  { id: 'c12', code: 'INF202', name: 'Bases de Données', teacherId: 't1', groupIds: ['g2'], type: 'TP', duration: 2, sessionsPerWeek: 1, priority: 1 },
  { id: 'c13', code: 'CHM101', name: 'Chimie Générale', teacherId: 't7', groupIds: ['g4'], type: 'CM', duration: 2, sessionsPerWeek: 1, priority: 1 },
  { id: 'c14', code: 'DRT301', name: 'Droit du Numérique', teacherId: 't8', groupIds: ['g3'], type: 'TD', duration: 2, sessionsPerWeek: 1, priority: 3 },
  { id: 'c15', code: 'MDS501', name: 'Machine Learning', teacherId: 't1', groupIds: ['g6'], type: 'CM', duration: 2, sessionsPerWeek: 1, priority: 1 },
  { id: 'c16', code: 'MDS502', name: 'Machine Learning (TP)', teacherId: 't6', groupIds: ['g6'], type: 'TP', duration: 2, sessionsPerWeek: 1, priority: 1 },
]

export const seedConstraints = [
  { id: 'k1', type: 'unavailability', entityType: 'teacher', entityId: 't1', day: 0, slot: 0, weight: 10, label: 'Réunion département' },
  { id: 'k2', type: 'unavailability', entityType: 'teacher', entityId: 't2', day: 2, slot: 5, weight: 10, label: 'Séminaire recherche' },
  { id: 'k3', type: 'unavailability', entityType: 'teacher', entityId: 't3', day: 4, slot: 7, weight: 10, label: 'Commission pédagogique' },
  { id: 'k4', type: 'unavailability', entityType: 'teacher', entityId: 't4', day: 1, slot: 0, weight: 10, label: 'Formation' },
  { id: 'k5', type: 'unavailability', entityType: 'room', entityId: 'r1', day: 4, slot: 8, weight: 10, label: 'Maintenance audiovisuel' },
  { id: 'k6', type: 'unavailability', entityType: 'room', entityId: 'r6', day: 2, slot: 7, weight: 10, label: 'Mise à jour logicielle' },
  { id: 'k7', type: 'unavailability', entityType: 'group', entityId: 'g1', day: 1, slot: 8, weight: 10, label: 'Activité sportive' },
  { id: 'k8', type: 'preference', entityType: 'teacher', entityId: 't5', day: 0, slot: 0, weight: 3, label: 'Préférence matin' },
  { id: 'k9', type: 'fixed', entityType: 'course', entityId: 'c13', day: 0, slot: 2, weight: 20, label: 'Créneau institutionnel fixe' },
]

export const seedSessions = [
  { id: 's1', courseId: 'c1', teacherId: 't1', roomId: 'r1', groupIds: ['g1'], day: 0, startSlot: 2, duration: 2, locked: false, status: 'planned' },
  { id: 's2', courseId: 'c1', teacherId: 't1', roomId: 'r1', groupIds: ['g1'], day: 2, startSlot: 2, duration: 2, locked: false, status: 'planned' },
  { id: 's3', courseId: 'c2', teacherId: 't6', roomId: 'r3', groupIds: ['g1'], day: 1, startSlot: 2, duration: 2, locked: false, status: 'planned' },
  { id: 's4', courseId: 'c3', teacherId: 't6', roomId: 'r6', groupIds: ['g1'], day: 3, startSlot: 6, duration: 2, locked: false, status: 'planned' },
  { id: 's5', courseId: 'c4', teacherId: 't2', roomId: 'r1', groupIds: ['g4'], day: 0, startSlot: 2, duration: 2, locked: false, status: 'planned' },
  { id: 's6', courseId: 'c4', teacherId: 't2', roomId: 'r1', groupIds: ['g4'], day: 2, startSlot: 5, duration: 2, locked: false, status: 'planned' },
  { id: 's7', courseId: 'c5', teacherId: 't2', roomId: 'r4', groupIds: ['g4'], day: 3, startSlot: 2, duration: 1, locked: false, status: 'planned' },
  { id: 's8', courseId: 'c6', teacherId: 't2', roomId: 'r2', groupIds: ['g3'], day: 2, startSlot: 5, duration: 2, locked: false, status: 'planned' },
  { id: 's9', courseId: 'c7', teacherId: 't3', roomId: 'r2', groupIds: ['g4'], day: 0, startSlot: 5, duration: 2, locked: false, status: 'planned' },
  { id: 's10', courseId: 'c7', teacherId: 't3', roomId: 'r2', groupIds: ['g4'], day: 3, startSlot: 0, duration: 2, locked: false, status: 'planned' },
  { id: 's11', courseId: 'c8', teacherId: 't3', roomId: 'r7', groupIds: ['g4'], day: 1, startSlot: 6, duration: 2, locked: false, status: 'planned' },
  { id: 's12', courseId: 'c9', teacherId: 't4', roomId: 'r3', groupIds: ['g1', 'g2'], day: 1, startSlot: 5, duration: 2, locked: false, status: 'planned' },
  { id: 's13', courseId: 'c10', teacherId: 't4', roomId: 'r4', groupIds: ['g5'], day: 2, startSlot: 7, duration: 2, locked: false, status: 'planned' },
  { id: 's14', courseId: 'c11', teacherId: 't5', roomId: 'r1', groupIds: ['g5'], day: 1, startSlot: 0, duration: 2, locked: false, status: 'planned' },
  { id: 's15', courseId: 'c11', teacherId: 't5', roomId: 'r2', groupIds: ['g5'], day: 4, startSlot: 2, duration: 2, locked: false, status: 'planned' },
  { id: 's16', courseId: 'c12', teacherId: 't1', roomId: 'r6', groupIds: ['g2'], day: 0, startSlot: 5, duration: 2, locked: false, status: 'planned' },
  { id: 's17', courseId: 'c13', teacherId: 't7', roomId: 'r2', groupIds: ['g4'], day: 0, startSlot: 2, duration: 2, locked: true, status: 'locked' },
  { id: 's18', courseId: 'c14', teacherId: 't8', roomId: 'r5', groupIds: ['g3'], day: 3, startSlot: 7, duration: 2, locked: false, status: 'planned' },
  { id: 's19', courseId: 'c15', teacherId: 't1', roomId: 'r1', groupIds: ['g6'], day: 4, startSlot: 0, duration: 2, locked: false, status: 'planned' },
  { id: 's20', courseId: 'c16', teacherId: 't6', roomId: 'r6', groupIds: ['g6'], day: 2, startSlot: 7, duration: 2, locked: false, status: 'planned' },
]

export const seedHistory = [
  { id: 'h1', date: '2026-12-08T09:12:00', objective: 'Équilibrage charge', before: 7, after: 3, utilization: 64, durationMs: 42, algorithm: 'MRV + Recherche locale', status: 'completed' },
  { id: 'h2', date: '2026-12-14T14:35:00', objective: 'Réduction conflits', before: 5, after: 1, utilization: 71, durationMs: 58, algorithm: 'MRV + Recherche locale', status: 'completed' },
  { id: 'h3', date: '2026-12-20T11:04:00', objective: 'Optimisation globale', before: 4, after: 2, utilization: 73, durationMs: 51, algorithm: 'MRV + Recherche locale', status: 'completed' },
]

export const initialData = {
  rooms: seedRooms,
  teachers: seedTeachers,
  groups: seedGroups,
  courses: seedCourses,
  constraints: seedConstraints,
  sessions: seedSessions,
  history: seedHistory,
  settings: {
    academicYear: '2026–2027',
    semester: 'Semestre 1',
    institution: 'SupNum — Nouakchott',
    lastOptimizedAt: null,
  },
}
