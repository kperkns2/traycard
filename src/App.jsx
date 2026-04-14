import { useEffect, useState } from 'react'
import { useFacility } from './hooks/useFacility'
import { useResidents } from './hooks/useResidents'
import { useLocalStorage } from './hooks/useLocalStorage'
import { hasShareLink, decodeShareLink, clearShareLink } from './utils/shareLink'
import Setup from './pages/Setup'
import Main from './pages/Main'

export default function App() {
  const { facility, setFacility, createFacility, loadDemo: loadDemoFacility } = useFacility()
  const { residents, setResidents, auditLog, setAuditLog, addResident, updateResident, deleteResident, importResidents, loadDemo: loadDemoResidents } = useResidents()
  const [darkMode, setDarkMode] = useLocalStorage('traycard_dark', false)
  const [sharedPayload, setSharedPayload] = useState(null)

  // Apply dark class to html
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [darkMode])

  // Check for incoming share link
  useEffect(() => {
    if (!hasShareLink()) return
    decodeShareLink(window.location.hash).then(payload => {
      if (payload) setSharedPayload(payload)
      clearShareLink()
    })
  }, [])

  const handleLoadDemo = () => {
    loadDemoFacility()
    loadDemoResidents()
  }

  const handleReset = () => {
    setFacility(null)
    setResidents([])
    setAuditLog([])
  }

  const handleCreateFacility = (name, address) => {
    createFacility(name, address)
  }

  // Shared link received — show a prompt regardless of current state
  if (sharedPayload) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-xl flex items-center justify-center text-2xl mx-auto">👀</div>
            <div className="text-center">
              <h2 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{sharedPayload.facility.name}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {sharedPayload.residents.length} resident{sharedPayload.residents.length !== 1 ? 's' : ''} shared with you
              </p>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Open this as a demo to explore the tray cards, then set up your own facility.
            </p>
            <button
              onClick={() => {
                setFacility(sharedPayload.facility)
                setResidents(sharedPayload.residents)
                setAuditLog([])
                setSharedPayload(null)
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl text-sm transition-colors"
            >
              Open shared facility
            </button>
            <button
              onClick={() => setSharedPayload(null)}
              className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-3 rounded-xl text-sm transition-colors"
            >
              {facility ? 'Go to my facility instead' : 'Set up my own facility'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!facility) {
    return (
      <Setup
        onCreateFacility={handleCreateFacility}
        onLoadDemo={handleLoadDemo}
      />
    )
  }

  return (
    <Main
      facility={facility}
      residents={residents}
      auditLog={auditLog}
      onAdd={(data) => addResident(data, facility.id)}
      onUpdate={(id, data, reasons) => updateResident(id, data, reasons)}
      onDelete={(id) => deleteResident(id)}
      onImport={(newResidents, keep) => importResidents(newResidents, keep)}
      onRestore={({ facility: f, residents: r, auditLog: a }) => {
        setFacility(f)
        setResidents(r)
        setAuditLog(a)
      }}
      onUpdateFacility={(updates) => setFacility(f => ({ ...f, ...updates }))}
      onReset={handleReset}
      darkMode={darkMode}
      toggleDark={() => setDarkMode(d => !d)}
    />
  )
}
