export const cn = (...classes) => classes.filter(Boolean).join(' ')

export const formatTime = (slot) => slot.start

export const formatDate = (iso) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateTime = (iso) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export const formatDuration = (ms) => ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`

export const initials = (name) =>
  name
    .split(' ')
    .filter((part) => !part.startsWith('Pr.') && !part.startsWith('Dr.') && !part.startsWith('M.'))
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'OP'

export const entityLabel = (data, entityType, entityId) => {
  const key = entityType === 'teacher' ? 'teachers' : entityType === 'room' ? 'rooms' : entityType === 'group' ? 'groups' : 'courses'
  const item = data[key].find((x) => x.id === entityId)
  if (!item) return '—'
  return item.name || `${item.code} — ${item.name}`
}
