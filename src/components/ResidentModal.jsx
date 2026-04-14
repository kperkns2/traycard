import { useState, useRef } from 'react'
import { TEXTURE_LEVELS, LIQUID_LEVELS } from '../utils/constants'
import { compressImage } from '../utils/imageUtils'

function TagInput({ label, tags, onChange, placeholder }) {
  const [input, setInput] = useState('')

  const addTag = (val) => {
    const trimmed = val.trim()
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed])
    }
    setInput('')
  }

  const removeTag = (tag) => onChange(tags.filter(t => t !== tag))

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <div className="flex flex-wrap gap-1.5 p-2 min-h-[44px] bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg">
        {tags.map(tag => (
          <span key={tag} className="inline-flex items-center gap-1 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm px-2 py-0.5 rounded-full">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="text-gray-400 hover:text-red-500 leading-none">×</button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(input) }
            if (e.key === 'Backspace' && !input && tags.length) removeTag(tags[tags.length - 1])
          }}
          onBlur={() => input && addTag(input)}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[100px] outline-none bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400"
        />
      </div>
      <p className="text-xs text-gray-400 mt-0.5">Press Enter or comma to add</p>
    </div>
  )
}

function ChangeReasonModal({ field, oldVal, newVal, onConfirm, onCancel }) {
  const [reason, setReason] = useState('')
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Reason for Change</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Changing <strong>{field}</strong> from <strong>{oldVal}</strong> to <strong>{newVal}</strong>. Please document the reason.
        </p>
        <textarea
          autoFocus
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="e.g. Physician order dated 04/14/2026, swallowing evaluation updated..."
          className="w-full h-24 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => onConfirm(reason)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
          >
            Confirm Change
          </button>
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-2.5 rounded-lg text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ResidentModal({ resident, facilityId, onSave, onClose }) {
  const isNew = !resident
  const [form, setForm] = useState({
    first_name: resident?.first_name || '',
    last_name: resident?.last_name || '',
    room_number: resident?.room_number || '',
    photo: resident?.photo || null,
    texture_level: resident?.diet_profile?.texture_level || '',
    liquid_consistency: resident?.diet_profile?.liquid_consistency || '',
    allergies: resident?.diet_profile?.allergies || [],
    intolerances: resident?.diet_profile?.intolerances || [],
    preferences: resident?.diet_profile?.preferences || [],
    portion_notes: resident?.diet_profile?.portion_notes || '',
    special_instructions: resident?.diet_profile?.special_instructions || '',
  })
  const [errors, setErrors] = useState({})
  const [pendingChange, setPendingChange] = useState(null)
  const [changeReasons, setChangeReasons] = useState({})
  const [photoLoading, setPhotoLoading] = useState(false)
  const photoInputRef = useRef()

  const handlePhotoFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setPhotoLoading(true)
    try {
      const compressed = await compressImage(file)
      set('photo', compressed)
    } catch {
      // silently ignore bad files
    }
    setPhotoLoading(false)
  }

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleDietChange = (key, val) => {
    const original = resident?.diet_profile?.[key]
    if (!isNew && original && original !== val && val) {
      // Trigger confirmation modal
      setPendingChange({ key, oldVal: original, newVal: val })
    } else {
      set(key, val)
    }
  }

  const validate = () => {
    const e = {}
    if (!form.first_name.trim()) e.first_name = 'Required'
    if (!form.last_name.trim()) e.last_name = 'Required'
    if (!form.room_number.trim()) e.room_number = 'Required'
    if (!form.texture_level) e.texture_level = 'Required'
    if (!form.liquid_consistency) e.liquid_consistency = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    onSave(form, changeReasons)
  }

  const confirmChange = (reason) => {
    const { key, newVal } = pendingChange
    const fieldLabel = key === 'texture_level' ? 'Texture Level' : 'Liquid Consistency'
    setChangeReasons(r => ({ ...r, [key]: { field: fieldLabel, from: pendingChange.oldVal, to: newVal, reason } }))
    set(key, newVal)
    setPendingChange(null)
  }

  const fieldClass = (err) =>
    `w-full px-3 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[44px] ${err ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`

  return (
    <>
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between rounded-t-2xl">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {isNew ? 'Add Resident' : `Edit — ${resident.first_name} ${resident.last_name}`}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none">&times;</button>
          </div>

          <div className="p-6 space-y-5">
            {/* Photo */}
            <div className="flex items-center gap-4">
              <div
                className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-500 flex-shrink-0 cursor-pointer hover:border-blue-400 transition-colors"
                onClick={() => photoInputRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); handlePhotoFile(e.dataTransfer.files[0]) }}
                title="Click or drag to upload photo"
              >
                {form.photo ? (
                  <img src={form.photo} alt="Resident" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                    {photoLoading ? (
                      <span className="text-xs">Loading…</span>
                    ) : (
                      <>
                        <svg className="w-7 h-7 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="text-xs">Photo</span>
                      </>
                    )}
                  </div>
                )}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => handlePhotoFile(e.target.files[0])}
                />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Photo <span className="text-gray-400 font-normal">(optional)</span></p>
                <p className="text-xs text-gray-400 dark:text-gray-500">Click the box or drag an image file.</p>
                {form.photo && (
                  <button
                    type="button"
                    onClick={() => set('photo', null)}
                    className="text-xs text-red-500 hover:text-red-700 transition-colors"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            {/* Name row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name *</label>
                <input className={fieldClass(errors.first_name)} value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="Jane" />
                {errors.first_name && <p className="text-red-500 text-xs mt-0.5">{errors.first_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name *</label>
                <input className={fieldClass(errors.last_name)} value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Smith" />
                {errors.last_name && <p className="text-red-500 text-xs mt-0.5">{errors.last_name}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Room Number *</label>
              <input className={fieldClass(errors.room_number)} value={form.room_number} onChange={e => set('room_number', e.target.value)} placeholder="101" />
              {errors.room_number && <p className="text-red-500 text-xs mt-0.5">{errors.room_number}</p>}
            </div>

            {/* Required diet fields */}
            {(errors.texture_level || errors.liquid_consistency) && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-lg p-3">
                <p className="text-sm text-red-700 dark:text-red-300 font-medium">Texture level and liquid consistency are required</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Texture Level *</label>
                <select
                  className={fieldClass(errors.texture_level)}
                  value={form.texture_level}
                  onChange={e => handleDietChange('texture_level', e.target.value)}
                >
                  <option value="">Select texture…</option>
                  {TEXTURE_LEVELS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Liquid Consistency *</label>
                <select
                  className={fieldClass(errors.liquid_consistency)}
                  value={form.liquid_consistency}
                  onChange={e => handleDietChange('liquid_consistency', e.target.value)}
                >
                  <option value="">Select liquid…</option>
                  {LIQUID_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </div>
            </div>

            <TagInput label="Allergies (safety critical)" tags={form.allergies} onChange={v => set('allergies', v)} placeholder="shellfish, peanuts…" />
            <TagInput label="Intolerances" tags={form.intolerances} onChange={v => set('intolerances', v)} placeholder="lactose, gluten…" />
            <TagInput label="Preferences" tags={form.preferences} onChange={v => set('preferences', v)} placeholder="decaf, extra salt…" />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Portion Notes</label>
              <textarea className={fieldClass(null) + ' resize-none'} rows={2} value={form.portion_notes} onChange={e => set('portion_notes', e.target.value)} placeholder="e.g. Small portions, no large cuts…" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Special Instructions</label>
              <textarea className={fieldClass(null) + ' resize-none'} rows={2} value={form.special_instructions} onChange={e => set('special_instructions', e.target.value)} placeholder="e.g. Crush medications, supervise swallowing…" />
            </div>
          </div>

          <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex gap-3 rounded-b-2xl">
            <button
              onClick={handleSave}
              className="flex-1 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 rounded-xl text-sm transition-colors"
            >
              {isNew ? 'Add Resident' : 'Save Changes'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-3 rounded-xl text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      {pendingChange && (
        <ChangeReasonModal
          field={pendingChange.key === 'texture_level' ? 'Texture Level' : 'Liquid Consistency'}
          oldVal={TEXTURE_LEVELS.find(t => t.value === pendingChange.oldVal)?.label || LIQUID_LEVELS.find(l => l.value === pendingChange.oldVal)?.label || pendingChange.oldVal}
          newVal={TEXTURE_LEVELS.find(t => t.value === pendingChange.newVal)?.label || LIQUID_LEVELS.find(l => l.value === pendingChange.newVal)?.label || pendingChange.newVal}
          onConfirm={confirmChange}
          onCancel={() => setPendingChange(null)}
        />
      )}
    </>
  )
}
