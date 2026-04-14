import { useState, useMemo, useRef } from 'react'
import { getTexture, getLiquid, isStale, isRecent, isComplete } from '../utils/constants'
import { generatePDF, generateSinglePDF } from '../utils/pdfGenerator'
import { exportData } from '../utils/dataIO'
import { encodeShareLink } from '../utils/shareLink'
import ComplianceCounts from './ComplianceCounts'
import ResidentModal from './ResidentModal'
import CSVImport from './CSVImport'
import DataIO from './DataIO'
import PrintPreview from './PrintPreview'

function Badge({ level, type }) {
  const item = type === 'texture' ? getTexture(level) : getLiquid(level)
  if (!item) return <span className="text-xs text-gray-400">—</span>
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border ${item.color}`}>
      {item.label}
    </span>
  )
}

function SortIcon({ field, sortBy, sortDir }) {
  if (sortBy !== field) return <span className="ml-1 text-gray-300 dark:text-gray-600">↕</span>
  return <span className="ml-1 text-blue-500">{sortDir === 'asc' ? '↑' : '↓'}</span>
}

function DeleteConfirm({ resident, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Delete Resident?</h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-5">
          This will permanently delete <strong>{resident.first_name} {resident.last_name}</strong> (Room {resident.room_number}). This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">
            Delete
          </button>
          <button onClick={onCancel} className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-2.5 rounded-xl text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

const DEMO_FACILITY_ID = 'demo-facility-001'

function DemoGuide({ onReset, onPrint, onEdit, onAdd }) {
  const [done, setDone] = useState({})
  const mark = (k) => setDone(d => ({ ...d, [k]: true }))

  const steps = [
    {
      key: 'print',
      icon: '🖨️',
      label: 'Print sample tray cards',
      desc: 'See what staff put on each tray. Click "Print All Cards" in the top bar.',
      action: () => { mark('print'); onPrint() },
      cta: 'Print now',
    },
    {
      key: 'edit',
      icon: '✏️',
      label: 'Open a resident profile',
      desc: 'Click Edit on any row below to see allergies, texture level, and diet details.',
      action: () => { mark('edit'); onEdit() },
      cta: 'Edit Jane Smith',
    },
    {
      key: 'add',
      icon: '➕',
      label: 'Add a resident',
      desc: 'Try adding a resident yourself — name, room, and two required diet fields.',
      action: () => { mark('add'); onAdd() },
      cta: 'Add resident',
    },
    {
      key: 'ready',
      icon: '🚀',
      label: 'Ready? Set up your real facility',
      desc: 'Everything you just did works the same way with your real residents.',
      action: onReset,
      cta: 'Start with real data →',
      highlight: true,
    },
  ]

  const completed = Object.keys(done).length

  return (
    <div className="mb-6 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-700 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-indigo-200 dark:border-indigo-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 font-bold text-sm uppercase tracking-wide">Demo Guide</span>
          <span className="bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-semibold px-2 py-0.5 rounded-full">
            {completed} / {steps.length} done
          </span>
        </div>
        <p className="text-xs text-indigo-500 dark:text-indigo-400 hidden sm:block">Try each step — then set up your real facility</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-indigo-200 dark:divide-indigo-700">
        {steps.map((step, i) => (
          <div
            key={step.key}
            className={`p-4 flex flex-col gap-2 transition-colors ${done[step.key] ? 'bg-indigo-100/60 dark:bg-indigo-900/30' : ''} ${step.highlight ? 'bg-indigo-100 dark:bg-indigo-900/50' : ''}`}
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">{done[step.key] ? '✅' : step.icon}</span>
              <span className={`text-sm font-semibold ${step.highlight ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-gray-200'}`}>
                {i + 1}. {step.label}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{step.desc}</p>
            <button
              onClick={step.action}
              className={`mt-auto text-xs font-semibold px-3 py-2 rounded-lg transition-colors min-h-[36px] ${
                step.highlight
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                  : done[step.key]
                  ? 'bg-indigo-200 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-300'
                  : 'bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/40'
              }`}
            >
              {done[step.key] && !step.highlight ? '✓ ' : ''}{step.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function FacilityEditor({ facility, onSave, onDelete, onClose }) {
  const [name, setName] = useState(facility.name)
  const [address, setAddress] = useState(facility.address || '')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')

  const handleSave = () => {
    if (!name.trim()) { setError('Name is required'); return }
    onSave({ name: name.trim(), address: address.trim() })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="border-b border-gray-200 dark:border-gray-700 px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-gray-900 dark:text-gray-100">Facility Settings</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none">&times;</button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Facility Name</label>
            <input
              autoFocus
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address <span className="text-gray-400 font-normal">(optional)</span></label>
            <input
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button onClick={handleSave} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors">
              Save
            </button>
            <button onClick={onClose} className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-2.5 rounded-lg text-sm transition-colors">
              Cancel
            </button>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="text-xs text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                Delete facility and all data
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                  This will permanently delete <strong>{facility.name}</strong> and all {''} resident data. Are you sure?
                </p>
                <div className="flex gap-2">
                  <button onClick={onDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg text-xs transition-colors">
                    Yes, delete everything
                  </button>
                  <button onClick={() => setConfirmDelete(false)} className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold py-2 rounded-lg text-xs transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard({ facility, residents, auditLog, onAdd, onUpdate, onDelete, onImport, onRestore, onReset, onUpdateFacility, darkMode, toggleDark }) {
  const isDemo = facility.id === DEMO_FACILITY_ID
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('last_name')
  const [sortDir, setSortDir] = useState('asc')
  const [showActive, setShowActive] = useState(true)
  const [filterTexture, setFilterTexture] = useState('')
  const [filterIncomplete, setFilterIncomplete] = useState(false)
  const [filterStale, setFilterStale] = useState(false)
  const [editResident, setEditResident] = useState(null) // null = closed, 'new' = new, or resident object
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [showCSV, setShowCSV] = useState(false)
  const [showDataIO, setShowDataIO] = useState(false)
  const [showFacilityEditor, setShowFacilityEditor] = useState(false)
  const [preview, setPreview] = useState(null) // { residents, filename } | null
  const [shareUrl, setShareUrl] = useState(null)
  const [copyLabel, setCopyLabel] = useState('Copy link')
  const [printing, setPrinting] = useState(false)

  const handleSort = (field) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDir('asc') }
  }

  const filtered = useMemo(() => {
    let list = residents.filter(r => showActive ? r.active : true)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(r =>
        r.first_name.toLowerCase().includes(q) ||
        r.last_name.toLowerCase().includes(q) ||
        r.room_number.toLowerCase().includes(q)
      )
    }
    if (filterTexture) list = list.filter(r => r.diet_profile?.texture_level === filterTexture)
    if (filterIncomplete) list = list.filter(r => !isComplete(r.diet_profile))
    if (filterStale) list = list.filter(r => isStale(r.diet_profile?.updated_at))

    list = [...list].sort((a, b) => {
      let av, bv
      if (sortBy === 'last_name') { av = a.last_name; bv = b.last_name }
      else if (sortBy === 'room_number') { av = a.room_number.padStart(10, '0'); bv = b.room_number.padStart(10, '0') }
      else if (sortBy === 'texture') { av = a.diet_profile?.texture_level || ''; bv = b.diet_profile?.texture_level || '' }
      else if (sortBy === 'liquid') { av = a.diet_profile?.liquid_consistency || ''; bv = b.diet_profile?.liquid_consistency || '' }
      else if (sortBy === 'updated') {
        av = a.diet_profile?.updated_at || ''
        bv = b.diet_profile?.updated_at || ''
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [residents, search, showActive, filterTexture, filterIncomplete, filterStale, sortBy, sortDir])

  const incompleteCount = residents.filter(r => r.active && !isComplete(r.diet_profile)).length

  const autoSave = () => exportData(facility, residents, auditLog)

  const doPrint = async (residentList, filename) => {
    setPrinting(true)
    if (residentList.length === 1) {
      await generateSinglePDF(residentList[0], facility)
    } else {
      await generatePDF(residentList, facility, filename)
    }
    autoSave()
    setPrinting(false)
  }

  const printAll = () => {
    const active = residents.filter(r => r.active)
    if (!active.length) return
    setPreview({ residents: active, filename: 'all_tray_cards.pdf' })
  }

  const printRecent = () => {
    const recent = residents.filter(r => r.active && isRecent(r.diet_profile?.updated_at))
    if (!recent.length) { alert('No residents updated in the last 7 days.'); return }
    setPreview({ residents: recent, filename: 'recent_tray_cards.pdf' })
  }

  const printOne = (r) => {
    setPreview({ residents: [r], filename: null })
  }

  const handleShare = async () => {
    const url = await encodeShareLink(facility, residents)
    setShareUrl(url)
  }

  const copyShare = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopyLabel('Copied!')
      setTimeout(() => setCopyLabel('Copy link'), 2000)
    })
  }

  const thClass = "px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer select-none hover:text-gray-800 dark:hover:text-gray-200 whitespace-nowrap"
  const tdClass = "px-4 py-3 text-sm text-gray-800 dark:text-gray-200"

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Top nav */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">TC</div>
            <button
              onClick={() => !isDemo && setShowFacilityEditor(true)}
              className={`text-left ${!isDemo ? 'hover:opacity-70 transition-opacity cursor-pointer' : 'cursor-default'}`}
              title={!isDemo ? 'Edit facility settings' : undefined}
            >
              <div className="font-bold text-gray-900 dark:text-gray-100 leading-tight">{facility.name}</div>
              {facility.address && <div className="text-xs text-gray-400">{facility.address}</div>}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={printAll}
              disabled={printing}
              className="hidden sm:flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
            >
              {printing ? '⏳' : '🖨️'} Print All Cards
            </button>
            {!isDemo && (
              <button
                onClick={handleShare}
                className="hidden sm:flex items-center gap-1.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Share
              </button>
            )}
            {isDemo && (
              <button
                onClick={onReset}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors shadow-sm"
              >
                Exit Demo →
              </button>
            )}
            <button
              onClick={toggleDark}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title="Toggle dark mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Demo mode banner */}
      {isDemo && (
        <div className="bg-indigo-600 text-white px-4 py-2.5 flex items-center justify-center gap-4 text-sm">
          <span className="font-medium">You're viewing demo data — none of this is real</span>
          <button
            onClick={onReset}
            className="bg-white text-indigo-700 font-bold px-4 py-1 rounded-lg text-xs hover:bg-indigo-50 transition-colors whitespace-nowrap"
          >
            Set up my real facility →
          </button>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Incomplete warning banner */}
        {incompleteCount > 0 && (
          <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl px-4 py-3 flex items-center gap-3">
            <span className="text-red-500 text-xl">⚠️</span>
            <p className="text-sm text-red-700 dark:text-red-300 font-medium">
              {incompleteCount} resident{incompleteCount !== 1 ? 's are' : ' is'} missing required texture or liquid consistency settings.
            </p>
            <button onClick={() => setFilterIncomplete(true)} className="ml-auto text-xs text-red-600 dark:text-red-400 font-semibold underline">
              Show them
            </button>
          </div>
        )}

        {isDemo && (
          <DemoGuide
            onReset={onReset}
            onPrint={printAll}
            onEdit={() => {
              const jane = residents.find(r => r.first_name === 'Jane')
              setEditResident(jane || residents[0] || 'new')
            }}
            onAdd={() => setEditResident('new')}
          />
        )}

        <ComplianceCounts residents={residents} />

        {/* Toolbar */}
        <div className="flex flex-wrap gap-3 mb-4 items-center">
          <input
            type="search"
            placeholder="Search residents…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[44px]"
          />
          <select
            value={filterTexture}
            onChange={e => setFilterTexture(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[44px]"
          >
            <option value="">All textures</option>
            <option value="regular">Regular</option>
            <option value="mechanical_soft">Mechanical Soft</option>
            <option value="minced">Minced</option>
            <option value="pureed">Pureed</option>
          </select>
          <label className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 cursor-pointer select-none">
            <input type="checkbox" checked={filterIncomplete} onChange={e => setFilterIncomplete(e.target.checked)} className="w-4 h-4" />
            Incomplete only
          </label>
          <label className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 cursor-pointer select-none">
            <input type="checkbox" checked={filterStale} onChange={e => setFilterStale(e.target.checked)} className="w-4 h-4" />
            Stale only
          </label>
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => setShowDataIO(true)}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors min-h-[44px]"
              title="Backup & restore data"
            >
              Backup / Restore
            </button>
            <button
              onClick={() => setShowCSV(true)}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors min-h-[44px]"
            >
              Import CSV
            </button>
            <button
              onClick={printRecent}
              disabled={printing}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors min-h-[44px]"
            >
              Print Updated (7d)
            </button>
            <button
              onClick={() => setEditResident('new')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors min-h-[44px]"
            >
              + Add Resident
            </button>
          </div>
        </div>

        {/* Mobile print button */}
        <button
          onClick={printAll}
          disabled={printing}
          className="sm:hidden w-full mb-4 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition-colors"
        >
          {printing ? '⏳ Generating PDF…' : '🖨️ Print All Tray Cards'}
        </button>

        {/* Table */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className={thClass} onClick={() => handleSort('last_name')}>
                    Name <SortIcon field="last_name" sortBy={sortBy} sortDir={sortDir} />
                  </th>
                  <th className={thClass} onClick={() => handleSort('room_number')}>
                    Room <SortIcon field="room_number" sortBy={sortBy} sortDir={sortDir} />
                  </th>
                  <th className={thClass} onClick={() => handleSort('texture')}>
                    Texture <SortIcon field="texture" sortBy={sortBy} sortDir={sortDir} />
                  </th>
                  <th className={thClass} onClick={() => handleSort('liquid')}>
                    Liquid <SortIcon field="liquid" sortBy={sortBy} sortDir={sortDir} />
                  </th>
                  <th className={thClass}>Allergies</th>
                  <th className={thClass} onClick={() => handleSort('updated')}>
                    Updated <SortIcon field="updated" sortBy={sortBy} sortDir={sortDir} />
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400">
                      No residents match your filters.
                    </td>
                  </tr>
                )}
                {filtered.map(r => {
                  const dp = r.diet_profile || {}
                  const allergies = dp.allergies || []
                  const stale = isComplete(dp) && isStale(dp.updated_at)
                  const incomplete = !isComplete(dp)
                  return (
                    <tr key={r.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors ${stale ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''} ${incomplete ? 'bg-red-50/50 dark:bg-red-900/10' : ''}`}>
                      <td className={tdClass}>
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
                            {r.photo
                              ? <img src={r.photo} alt="" className="w-full h-full object-cover" />
                              : <svg className="w-full h-full text-gray-400 dark:text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
                            }
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-gray-100">{r.last_name}, {r.first_name}</div>
                            {incomplete && <span className="text-xs text-red-500 font-medium">Incomplete</span>}
                            {stale && <span className="text-xs text-amber-600 font-medium">Stale</span>}
                          </div>
                        </div>
                      </td>
                      <td className={tdClass + ' font-mono'}>{r.room_number}</td>
                      <td className={tdClass}><Badge level={dp.texture_level} type="texture" /></td>
                      <td className={tdClass}><Badge level={dp.liquid_consistency} type="liquid" /></td>
                      <td className={tdClass}>
                        {allergies.length > 0 ? (
                          <span className="inline-flex items-center gap-1">
                            <span className="bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
                              {allergies.length} allerg{allergies.length !== 1 ? 'ies' : 'y'}
                            </span>
                            <span className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[100px]" title={allergies.join(', ')}>
                              {allergies.join(', ')}
                            </span>
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">None</span>
                        )}
                      </td>
                      <td className={tdClass}>
                        <span className={`text-xs ${stale ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                          {dp.updated_at ? new Date(dp.updated_at).toLocaleDateString() : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditResident(r)}
                            className="px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors min-h-[36px]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => printOne(r)}
                            disabled={printing}
                            className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors min-h-[36px] disabled:opacity-50"
                          >
                            Print
                          </button>
                          <button
                            onClick={() => setDeleteTarget(r)}
                            className="px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors min-h-[36px]"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-400">
            Showing {filtered.length} of {residents.filter(r => showActive ? r.active : true).length} residents
          </div>
        </div>
      </main>

      {/* Sticky mobile print footer */}
      {printing && (
        <div className="fixed bottom-0 left-0 right-0 bg-blue-600 text-white text-center py-3 text-sm font-medium z-50">
          Generating PDF… please wait
        </div>
      )}

      {editResident !== null && (
        <ResidentModal
          resident={editResident === 'new' ? null : editResident}
          facilityId={facility.id}
          onSave={(data, reasons) => {
            if (editResident === 'new') onAdd(data)
            else onUpdate(editResident.id, data, Object.keys(reasons).length ? reasons : null)
            setEditResident(null)
          }}
          onClose={() => setEditResident(null)}
        />
      )}

      {deleteTarget && (
        <DeleteConfirm
          resident={deleteTarget}
          onConfirm={() => { onDelete(deleteTarget.id); setDeleteTarget(null) }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {showCSV && (
        <CSVImport
          facilityId={facility.id}
          existingCount={residents.length}
          onImport={(newResidents, keep) => { onImport(newResidents, keep); setShowCSV(false) }}
          onClose={() => setShowCSV(false)}
        />
      )}

      {showDataIO && (
        <DataIO
          facility={facility}
          residents={residents}
          auditLog={auditLog}
          onImport={onRestore}
          onReset={onReset}
          onClose={() => setShowDataIO(false)}
        />
      )}

      {showFacilityEditor && (
        <FacilityEditor
          facility={facility}
          onSave={onUpdateFacility}
          onDelete={() => { onReset(); setShowFacilityEditor(false) }}
          onClose={() => setShowFacilityEditor(false)}
        />
      )}

      {preview && (
        <PrintPreview
          residents={preview.residents}
          facility={facility}
          filename={preview.filename}
          onConfirm={() => { setPreview(null); doPrint(preview.residents, preview.filename) }}
          onClose={() => setPreview(null)}
        />
      )}

      {shareUrl && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-900 dark:text-gray-100">Shareable Link</h2>
              <button onClick={() => setShareUrl(null)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Anyone with this link can view a read-only demo of your facility. Photos are not included.
            </p>
            <div className="flex gap-2">
              <input
                readOnly
                value={shareUrl}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-mono truncate"
                onClick={e => e.target.select()}
              />
              <button
                onClick={copyShare}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm transition-colors whitespace-nowrap"
              >
                {copyLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
