import { useState, useEffect, useRef } from 'react'
import { generatePDF, generateSinglePDF } from '../utils/pdfGenerator'

export default function PrintPreview({ residents, facility, filename, onConfirm, onClose }) {
  const [url, setUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const prevUrl = useRef(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const generate = residents.length === 1
      ? generateSinglePDF(residents[0], facility, 'preview')
      : generatePDF(residents, facility, filename, 'preview')

    generate.then(blobUrl => {
      if (cancelled) return
      if (prevUrl.current) URL.revokeObjectURL(prevUrl.current)
      prevUrl.current = blobUrl
      setUrl(blobUrl)
      setLoading(false)
    })

    return () => { cancelled = true }
  }, [])

  // Clean up blob URL on unmount
  useEffect(() => {
    return () => { if (prevUrl.current) URL.revokeObjectURL(prevUrl.current) }
  }, [])

  const label = residents.length === 1
    ? `${residents[0].first_name} ${residents[0].last_name}`
    : `${residents.length} residents`

  return (
    <div className="fixed inset-0 bg-black/70 flex flex-col z-50">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-5 py-3 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="font-bold text-gray-900 dark:text-gray-100 text-sm">Print Preview — {label}</h2>
          <p className="text-xs text-gray-400 mt-0.5">Review before printing</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onConfirm}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
          >
            Print {residents.length === 1 ? 'Card' : `${residents.length} Cards`}
          </button>
          <button
            onClick={onClose}
            className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>

      <div className="flex-1 bg-gray-200 dark:bg-gray-800 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-400 text-sm">
            Generating preview…
          </div>
        )}
        {url && (
          <iframe
            src={url}
            className="w-full h-full border-0"
            title="Tray card preview"
          />
        )}
      </div>
    </div>
  )
}
