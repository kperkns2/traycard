import { useState, useRef } from 'react'
import { parseCSV, downloadTemplate } from '../utils/csvParser'

export default function CSVImport({ facilityId, existingCount, onImport, onClose }) {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [keepDemo, setKeepDemo] = useState(false)
  const inputRef = useRef()

  const handleFile = async (f) => {
    if (!f) return
    setFile(f)
    setLoading(true)
    const parsed = await parseCSV(f, facilityId)
    setResult(parsed)
    setLoading(false)
  }

  const handleImport = () => {
    onImport(result.residents, keepDemo)
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Import from CSV</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none">&times;</button>
        </div>

        <div className="p-6 space-y-4">
          <div
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors"
            onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
          >
            <div className="text-4xl mb-2">📄</div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {file ? file.name : 'Click to upload or drag & drop your CSV file'}
            </p>
            <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={e => handleFile(e.target.files[0])} />
          </div>

          <button
            onClick={downloadTemplate}
            className="w-full text-sm text-blue-600 dark:text-blue-400 hover:underline py-1"
          >
            Download template CSV →
          </button>

          {loading && (
            <div className="text-center text-sm text-gray-500 dark:text-gray-400">Parsing file…</div>
          )}

          {result && !loading && (
            <div className="space-y-3">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-3">
                <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                  {result.residents.length} resident{result.residents.length !== 1 ? 's' : ''} ready to import
                </p>
              </div>

              {result.errors.length > 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-3 max-h-32 overflow-y-auto">
                  <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-1">{result.errors.length} row{result.errors.length !== 1 ? 's' : ''} skipped:</p>
                  {result.errors.map((e, i) => (
                    <p key={i} className="text-xs text-red-600 dark:text-red-400">{e}</p>
                  ))}
                </div>
              )}

              {existingCount > 0 && (
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={keepDemo}
                    onChange={e => setKeepDemo(e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  Keep existing {existingCount} residents (otherwise they'll be replaced)
                </label>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex gap-3">
          <button
            onClick={handleImport}
            disabled={!result || result.residents.length === 0 || loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl text-sm transition-colors"
          >
            Import {result?.residents.length || 0} Residents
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
  )
}
