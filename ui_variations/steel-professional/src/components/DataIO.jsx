import { useState, useRef } from 'react'
import { exportData, parseImport } from '../utils/dataIO'

export default function DataIO({ facility, residents, auditLog, onImport, onReset, onClose }) {
  const [file, setFile] = useState(null)
  const [parsed, setParsed] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mergeMode, setMergeMode] = useState('merge') // 'merge' | 'replace'
  const inputRef = useRef()

  const handleFile = async (f) => {
    if (!f) return
    setFile(f)
    setError('')
    setParsed(null)
    setLoading(true)
    try {
      const result = await parseImport(f)
      setParsed(result)
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }

  const handleImport = () => {
    if (mergeMode === 'merge') {
      // Keep existing residents, append incoming ones (skip duplicates by id)
      const existingIds = new Set(residents.map(r => r.id))
      const newResidents = parsed.residents.filter(r => !existingIds.has(r.id))
      onImport({
        facility,                          // keep current facility
        residents: [...residents, ...newResidents],
        auditLog: [...auditLog, ...(parsed.auditLog || [])],
      })
    } else {
      onImport(parsed)
    }
    onClose()
  }

  const newCount = parsed
    ? mergeMode === 'merge'
      ? parsed.residents.filter(r => !residents.some(e => e.id === r.id)).length
      : parsed.residents.length
    : 0

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Backup & Restore</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none">&times;</button>
        </div>

        <div className="p-6 space-y-5">
          {/* Export */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">💾</span>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Export backup</h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Downloads a <code className="bg-gray-200 dark:bg-gray-600 px-1 rounded text-xs">.json</code> file
              with all facility and resident data. Keep it as a backup, or use it to bulk-add residents with an AI assistant.
            </p>
            <button
              onClick={() => exportData(facility, residents, auditLog)}
              className="w-full mt-1 bg-gray-900 dark:bg-gray-100 hover:bg-gray-700 dark:hover:bg-white text-white dark:text-gray-900 font-semibold py-2.5 rounded-lg text-sm transition-colors"
            >
              Download {residents.length} resident{residents.length !== 1 ? 's' : ''} as JSON
            </button>
          </div>

          {/* Import */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">📂</span>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Import from file</h3>
            </div>

            <div
              className="border-2 border-dashed border-gray-300 dark:border-gray-500 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors"
              onClick={() => inputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
            >
              <div className="text-3xl mb-1">📄</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {file ? file.name : 'Click or drag a .json backup file'}
              </p>
              <input ref={inputRef} type="file" accept=".json" className="hidden" onChange={e => handleFile(e.target.files[0])} />
            </div>

            {loading && <p className="text-center text-sm text-gray-400">Reading file…</p>}

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-3">
                <p className="text-sm text-red-700 dark:text-red-300 whitespace-pre-wrap">{error}</p>
              </div>
            )}

            {parsed && !loading && (
              <>
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-3 space-y-0.5">
                  <p className="text-sm font-semibold text-green-700 dark:text-green-300">File looks good</p>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    {parsed.residents.length} resident{parsed.residents.length !== 1 ? 's' : ''} in file
                    {parsed.facility.name !== facility.name && ` · from "${parsed.facility.name}"`}
                  </p>
                </div>

                {/* Merge / Replace toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setMergeMode('merge')}
                    className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors text-left ${
                      mergeMode === 'merge'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className="font-semibold">Add to existing</div>
                    <div className="text-xs mt-0.5 opacity-75">
                      Keeps your {residents.length} resident{residents.length !== 1 ? 's' : ''}, adds new ones
                    </div>
                  </button>
                  <button
                    onClick={() => setMergeMode('replace')}
                    className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors text-left ${
                      mergeMode === 'replace'
                        ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                        : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className="font-semibold">Replace all</div>
                    <div className="text-xs mt-0.5 opacity-75">
                      Discards current data, loads file
                    </div>
                  </button>
                </div>

                {mergeMode === 'replace' && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    Your current {residents.length} resident{residents.length !== 1 ? 's' : ''} will be permanently deleted.
                    Export a backup first if you need them.
                  </p>
                )}
              </>
            )}

            <button
              onClick={handleImport}
              disabled={!parsed || loading}
              className={`w-full font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-white ${
                mergeMode === 'replace' && parsed
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {!parsed
                ? 'Select a file above'
                : mergeMode === 'merge'
                ? `Add ${newCount} resident${newCount !== 1 ? 's' : ''} to your ${residents.length}`
                : `Replace all data with ${newCount} resident${newCount !== 1 ? 's' : ''}`}
            </button>
          </div>

          {/* Danger zone */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <button
              onClick={() => {
                if (window.confirm(`Delete all ${residents.length} residents and start over? This cannot be undone.`)) {
                  onReset()
                  onClose()
                }
              }}
              className="text-xs text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
            >
              Delete all data and start over
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
