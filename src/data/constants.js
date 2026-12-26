export const DAYS = [
  { id: 0, short: 'Lun', label: 'Lundi' },
  { id: 1, short: 'Mar', label: 'Mardi' },
  { id: 2, short: 'Mer', label: 'Mercredi' },
  { id: 3, short: 'Jeu', label: 'Jeudi' },
  { id: 4, short: 'Ven', label: 'Vendredi' },
]

export const SLOTS = [
  { id: 0, start: '08:00', end: '09:00' },
  { id: 1, start: '09:00', end: '10:00' },
  { id: 2, start: '10:00', end: '11:00' },
  { id: 3, start: '11:00', end: '12:00' },
  { id: 4, start: '12:00', end: '13:00', break: true },
  { id: 5, start: '13:00', end: '14:00' },
  { id: 6, start: '14:00', end: '15:00' },
  { id: 7, start: '15:00', end: '16:00' },
  { id: 8, start: '16:00', end: '17:00' },
  { id: 9, start: '17:00', end: '18:00' },
]

export const SLOT_HEIGHT = 54
export const BREAK_SLOT = 4

export const ROOM_TYPES = ['Amphi', 'Salle', 'Labo']

export const SESSION_TYPES = {
  CM: { label: 'Cours magistral', short: 'CM', preferredRoom: 'Amphi', color: 'blue' },
  TD: { label: 'Travaux dirigés', short: 'TD', preferredRoom: 'Salle', color: 'emerald' },
  TP: { label: 'Travaux pratiques', short: 'TP', preferredRoom: 'Labo', color: 'violet' },
}

export const STATUS_META = {
  available: { label: 'Disponible', dot: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700' },
  occupied: { label: 'Occupé', dot: 'bg-rose-500', bg: 'bg-rose-50', text: 'text-rose-700' },
  optimized: { label: 'Optimisé', dot: 'bg-indigo-500', bg: 'bg-indigo-50', text: 'text-indigo-700' },
  locked: { label: 'Verrouillé', dot: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700' },
}

export const CONSTRAINT_TYPES = {
  unavailability: { label: 'Indisponibilité', color: 'rose' },
  fixed: { label: 'Créneau fixe', color: 'indigo' },
  preference: { label: 'Préférence', color: 'emerald' },
}
