import { useState } from 'react'

export default function Setup({ onCreateFacility, onLoadDemo }) {
  const [mode, setMode] = useState(null) // null | 'real'
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [error, setError] = useState('')

  const handleCreate = () => {
    if (!name.trim()) { setError('Facility name is required'); return }
    onCreateFacility(name, address)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo + headline */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg">
            TC
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">TrayCard Manager</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            Dietary tray cards for assisted living — always accurate, always printable.
          </p>
        </div>

        {mode === null && (
          <div className="space-y-3">
            {/* Real path */}
            <button
              onClick={() => setMode('real')}
              className="w-full bg-white dark:bg-gray-900 hover:bg-blue-50 dark:hover:bg-gray-800 border-2 border-blue-200 dark:border-blue-800 hover:border-blue-400 dark:hover:border-blue-600 rounded-2xl p-5 text-left transition-all shadow-sm group"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg flex-shrink-0 mt-0.5">
                  🏥
                </div>
                <div>
                  <div className="font-bold text-gray-900 dark:text-gray-100 text-base group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                    Set up my facility
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    Enter your facility name and start managing real resident diet profiles.
                  </div>
                  <div className="text-xs text-blue-600 dark:text-blue-400 mt-2 font-medium">
                    Takes 30 seconds →
                  </div>
                </div>
              </div>
            </button>

            {/* Demo path */}
            <button
              onClick={onLoadDemo}
              className="w-full bg-white dark:bg-gray-900 hover:bg-indigo-50 dark:hover:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600 rounded-2xl p-5 text-left transition-all shadow-sm group"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-lg flex-shrink-0 mt-0.5">
                  👀
                </div>
                <div>
                  <div className="font-bold text-gray-900 dark:text-gray-100 text-base group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">
                    See a live demo first
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    Explore a sample facility with 5 residents. Print example tray cards, try editing profiles — no commitment.
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-2 font-medium">
                    You can set up your real facility afterward
                  </div>
                </div>
              </div>
            </button>
          </div>
        )}

        {mode === 'real' && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3 mb-1">
              <button
                onClick={() => setMode(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors text-sm"
              >
                ← Back
              </button>
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Your Facility</h2>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Facility Name *
              </label>
              <input
                autoFocus
                type="text"
                value={name}
                onChange={e => { setName(e.target.value); setError('') }}
                placeholder="Sunrise Assisted Living"
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
              />
              {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Address <span className="text-gray-400 font-normal">(optional — appears on tray cards)</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="1234 Main St, Springfield, IL 62701"
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
              />
            </div>

            <button
              onClick={handleCreate}
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm"
            >
              Create Facility
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
