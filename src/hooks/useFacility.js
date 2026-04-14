import { useLocalStorage } from './useLocalStorage'
import { v4 as uuidv4 } from 'uuid'

const DEMO_FACILITY = {
  id: 'demo-facility-001',
  name: 'Sunrise Assisted Living',
  address: '1234 Sunrise Blvd, Springfield, IL 62701',
  created_at: new Date().toISOString(),
}

export function useFacility() {
  const [facility, setFacility] = useLocalStorage('traycard_facility', null)

  const createFacility = (name, address) => {
    const f = {
      id: uuidv4(),
      name: name.trim(),
      address: address?.trim() || '',
      created_at: new Date().toISOString(),
    }
    setFacility(f)
    return f
  }

  const loadDemo = () => {
    setFacility(DEMO_FACILITY)
    return DEMO_FACILITY
  }

  const updateFacility = (updates) => {
    setFacility(prev => ({ ...prev, ...updates }))
  }

  return { facility, setFacility, createFacility, loadDemo, updateFacility }
}
