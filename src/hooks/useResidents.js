import { useLocalStorage } from './useLocalStorage'
import { v4 as uuidv4 } from 'uuid'
import { isComplete } from '../utils/constants'

const now = new Date().toISOString()
const stale40 = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString()

export const DEMO_RESIDENTS = [
  {
    id: 'demo-r-001',
    facility_id: 'demo-facility-001',
    first_name: 'Jane',
    last_name: 'Smith',
    room_number: '101',
    active: true,
    diet_profile: {
      texture_level: 'pureed',
      liquid_consistency: 'honey_thick',
      allergies: ['Shellfish', 'Peanuts'],
      intolerances: [],
      preferences: [],
      portion_notes: '',
      special_instructions: 'Crush all medications before serving',
      updated_at: now,
      completed: true,
    },
  },
  {
    id: 'demo-r-002',
    facility_id: 'demo-facility-001',
    first_name: 'Robert',
    last_name: 'Jones',
    room_number: '105',
    active: true,
    diet_profile: {
      texture_level: 'minced',
      liquid_consistency: 'nectar_thick',
      allergies: [],
      intolerances: [],
      preferences: ['Decaf only', 'No spicy food'],
      portion_notes: 'Small portions preferred',
      special_instructions: '',
      updated_at: now,
      completed: true,
    },
  },
  {
    id: 'demo-r-003',
    facility_id: 'demo-facility-001',
    first_name: 'Patricia',
    last_name: 'Chen',
    room_number: '110',
    active: true,
    diet_profile: {
      texture_level: 'mechanical_soft',
      liquid_consistency: 'thin',
      allergies: ['Gluten'],
      intolerances: ['Lactose'],
      preferences: [],
      portion_notes: '',
      special_instructions: 'Gluten-free tray required',
      updated_at: stale40,
      completed: true,
    },
  },
  {
    id: 'demo-r-004',
    facility_id: 'demo-facility-001',
    first_name: 'Michael',
    last_name: 'Rodriguez',
    room_number: '115',
    active: true,
    diet_profile: {
      texture_level: 'regular',
      liquid_consistency: 'thin',
      allergies: [],
      intolerances: [],
      preferences: ['Extra salt', 'Extra pepper'],
      portion_notes: '',
      special_instructions: '',
      updated_at: now,
      completed: true,
    },
  },
  {
    id: 'demo-r-005',
    facility_id: 'demo-facility-001',
    first_name: 'Eleanor',
    last_name: 'Brown',
    room_number: '120',
    active: true,
    diet_profile: {
      texture_level: 'mechanical_soft',
      liquid_consistency: 'honey_thick',
      allergies: [],
      intolerances: ['Dairy'],
      preferences: ['Warm beverages only'],
      portion_notes: 'Large portions',
      special_instructions: '',
      updated_at: stale40,
      completed: true,
    },
  },
]

export function useResidents() {
  const [residents, setResidents] = useLocalStorage('traycard_residents', [])
  const [auditLog, setAuditLog] = useLocalStorage('traycard_audit', [])

  const loadDemo = () => {
    setResidents(DEMO_RESIDENTS)
  }

  const addResident = (data, facilityId) => {
    const r = {
      id: uuidv4(),
      facility_id: facilityId,
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      room_number: data.room_number.trim(),
      photo: data.photo || null,
      active: true,
      diet_profile: {
        texture_level: data.texture_level || '',
        liquid_consistency: data.liquid_consistency || '',
        allergies: data.allergies || [],
        intolerances: data.intolerances || [],
        preferences: data.preferences || [],
        portion_notes: data.portion_notes || '',
        special_instructions: data.special_instructions || '',
        updated_at: new Date().toISOString(),
        completed: isComplete(data),
      },
    }
    setResidents(prev => [...prev, r])
    return r
  }

  const updateResident = (id, data, changeReasons) => {
    setResidents(prev =>
      prev.map(r => {
        if (r.id !== id) return r
        const newDp = {
          ...r.diet_profile,
          texture_level: data.texture_level || '',
          liquid_consistency: data.liquid_consistency || '',
          allergies: data.allergies || [],
          intolerances: data.intolerances || [],
          preferences: data.preferences || [],
          portion_notes: data.portion_notes || '',
          special_instructions: data.special_instructions || '',
          updated_at: new Date().toISOString(),
          completed: !!(data.texture_level && data.liquid_consistency),
        }
        return {
          ...r,
          first_name: data.first_name.trim(),
          last_name: data.last_name.trim(),
          room_number: data.room_number.trim(),
          photo: data.photo ?? r.photo ?? null,
          diet_profile: newDp,
        }
      })
    )
    if (changeReasons) {
      const entry = {
        id: uuidv4(),
        resident_id: id,
        timestamp: new Date().toISOString(),
        ...changeReasons,
      }
      setAuditLog(prev => [...prev, entry])
    }
  }

  const deleteResident = (id) => {
    setResidents(prev => prev.filter(r => r.id !== id))
  }

  const importResidents = (newResidents, keepExisting = false) => {
    if (keepExisting) {
      setResidents(prev => [...prev, ...newResidents])
    } else {
      setResidents(newResidents)
    }
  }

  return {
    residents,
    setResidents,
    auditLog,
    setAuditLog,
    loadDemo,
    addResident,
    updateResident,
    deleteResident,
    importResidents,
  }
}
