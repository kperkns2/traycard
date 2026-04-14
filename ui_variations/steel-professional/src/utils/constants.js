export const TEXTURE_LEVELS = [
  { value: 'regular', label: 'Regular', color: 'bg-green-100 text-green-800 border-green-300', hex: '#166534', bg: '#dcfce7' },
  { value: 'mechanical_soft', label: 'Mechanical Soft', color: 'bg-yellow-100 text-yellow-800 border-yellow-300', hex: '#854d0e', bg: '#fef9c3' },
  { value: 'minced', label: 'Minced', color: 'bg-orange-100 text-orange-800 border-orange-300', hex: '#9a3412', bg: '#ffedd5' },
  { value: 'pureed', label: 'Pureed', color: 'bg-red-100 text-red-800 border-red-300', hex: '#991b1b', bg: '#fee2e2' },
]

export const LIQUID_LEVELS = [
  { value: 'thin', label: 'Thin', color: 'bg-blue-100 text-blue-800 border-blue-300', hex: '#1e40af', bg: '#dbeafe' },
  { value: 'nectar_thick', label: 'Nectar Thick', color: 'bg-sky-100 text-sky-800 border-sky-300', hex: '#075985', bg: '#e0f2fe' },
  { value: 'honey_thick', label: 'Honey Thick', color: 'bg-amber-100 text-amber-800 border-amber-300', hex: '#92400e', bg: '#fef3c7' },
  { value: 'pudding_thick', label: 'Pudding Thick', color: 'bg-orange-200 text-orange-900 border-orange-400', hex: '#7c2d12', bg: '#fed7aa' },
]

export const getTexture = (value) => TEXTURE_LEVELS.find(t => t.value === value)
export const getLiquid = (value) => LIQUID_LEVELS.find(l => l.value === value)

export const STALE_DAYS = 30
export const RECENT_DAYS = 7

export const isStale = (updatedAt) => {
  if (!updatedAt) return true
  const diff = (Date.now() - new Date(updatedAt).getTime()) / (1000 * 60 * 60 * 24)
  return diff > STALE_DAYS
}

export const isRecent = (updatedAt) => {
  if (!updatedAt) return false
  const diff = (Date.now() - new Date(updatedAt).getTime()) / (1000 * 60 * 60 * 24)
  return diff <= RECENT_DAYS
}

export const isComplete = (dietProfile) => {
  return !!(dietProfile?.texture_level && dietProfile?.liquid_consistency)
}
