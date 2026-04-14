/**
 * TrayCard Manager — Data Export / Import
 *
 * Export format (version 1):
 * {
 *   _traycard_version: 1,
 *   _exported_at: ISO timestamp,
 *   _note: human/AI instructions,
 *   facility: { id, name, address, created_at },
 *   residents: [
 *     {
 *       id, facility_id, first_name, last_name, room_number, active,
 *       diet_profile: {
 *         texture_level:       "regular" | "mechanical_soft" | "minced" | "pureed"
 *         liquid_consistency:  "thin" | "nectar_thick" | "honey_thick" | "pudding_thick"
 *         allergies:           string[]   — e.g. ["Shellfish", "Peanuts"]
 *         intolerances:        string[]   — e.g. ["Lactose"]
 *         preferences:         string[]   — e.g. ["Decaf only"]
 *         portion_notes:       string
 *         special_instructions: string
 *         updated_at:          ISO timestamp
 *         completed:           boolean
 *       }
 *     }
 *   ],
 *   audit_log: [ { id, resident_id, timestamp, field, from, to, reason } ]
 * }
 *
 * To add residents via AI: provide the facility JSON to Claude and ask it to add
 * residents following this schema. Import the resulting JSON to load them instantly.
 */

const CURRENT_VERSION = 1

export function exportData(facility, residents, auditLog = []) {
  const payload = {
    _traycard_version: CURRENT_VERSION,
    _exported_at: new Date().toISOString(),
    _note: 'TrayCard Manager backup. To bulk-add residents with an AI assistant, share this file and ask it to add residents following the schema above. Then import the updated file.',
    facility,
    residents,
    audit_log: auditLog,
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const facilitySlug = (facility?.name || 'traycard').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
  const date = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `${facilitySlug}_${date}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function parseImport(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result)
        const errors = validateImport(data)
        if (errors.length) {
          reject(new Error(errors.join('\n')))
          return
        }
        resolve({
          facility: data.facility,
          residents: data.residents,
          auditLog: data.audit_log || [],
        })
      } catch {
        reject(new Error('File is not valid JSON.'))
      }
    }
    reader.onerror = () => reject(new Error('Could not read file.'))
    reader.readAsText(file)
  })
}

function validateImport(data) {
  const errors = []
  if (!data._traycard_version) errors.push('Missing _traycard_version — this may not be a TrayCard export file.')
  if (!data.facility?.name) errors.push('Missing facility name.')
  if (!Array.isArray(data.residents)) errors.push('Missing residents array.')
  return errors
}
