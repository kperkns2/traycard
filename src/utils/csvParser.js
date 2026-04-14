import Papa from 'papaparse'
import { v4 as uuidv4 } from 'uuid'

const VALID_TEXTURES = ['regular', 'mechanical_soft', 'minced', 'pureed']
const VALID_LIQUIDS = ['thin', 'nectar_thick', 'honey_thick', 'pudding_thick']

export function parseCSV(file, facilityId) {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const residents = []
        const errors = []
        results.data.forEach((row, i) => {
          const rowNum = i + 2
          const missing = []
          if (!row.first_name?.trim()) missing.push('first_name')
          if (!row.last_name?.trim()) missing.push('last_name')
          if (!row.room_number?.trim()) missing.push('room_number')
          if (missing.length) {
            errors.push(`Row ${rowNum}: missing required fields: ${missing.join(', ')}`)
            return
          }
          const texture = row.texture_level?.trim().toLowerCase()
          const liquid = row.liquid_consistency?.trim().toLowerCase()
          if (texture && !VALID_TEXTURES.includes(texture)) {
            errors.push(`Row ${rowNum}: invalid texture_level "${texture}"`)
            return
          }
          if (liquid && !VALID_LIQUIDS.includes(liquid)) {
            errors.push(`Row ${rowNum}: invalid liquid_consistency "${liquid}"`)
            return
          }
          const splitList = (val) =>
            val ? val.split(';').map(s => s.trim()).filter(Boolean) : []
          residents.push({
            id: uuidv4(),
            facility_id: facilityId,
            first_name: row.first_name.trim(),
            last_name: row.last_name.trim(),
            room_number: row.room_number.trim(),
            active: true,
            diet_profile: {
              texture_level: texture || '',
              liquid_consistency: liquid || '',
              allergies: splitList(row.allergies),
              intolerances: splitList(row.intolerances),
              preferences: splitList(row.preferences),
              portion_notes: row.portion_notes?.trim() || '',
              special_instructions: row.special_instructions?.trim() || '',
              updated_at: new Date().toISOString(),
              completed: !!(texture && liquid),
            },
          })
        })
        resolve({ residents, errors })
      },
    })
  })
}

export const CSV_TEMPLATE_HEADERS =
  'first_name,last_name,room_number,texture_level,liquid_consistency,allergies,intolerances,preferences,portion_notes,special_instructions'

export function downloadTemplate() {
  const example = `Jane,Smith,101,pureed,honey_thick,shellfish;peanuts,,,"Extra care with swallowing","Crush all medications"`
  const content = CSV_TEMPLATE_HEADERS + '\n' + example
  const blob = new Blob([content], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'traycard_import_template.csv'
  a.click()
  URL.revokeObjectURL(url)
}
