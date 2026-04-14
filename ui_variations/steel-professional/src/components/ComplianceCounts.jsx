import { isStale, isComplete } from '../utils/constants'

export default function ComplianceCounts({ residents }) {
  const active = residents.filter(r => r.active)
  const total = active.length
  const complete = active.filter(r => isComplete(r.diet_profile)).length
  const incomplete = total - complete
  const stale = active.filter(r => isComplete(r.diet_profile) && isStale(r.diet_profile?.updated_at)).length

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center shadow-sm">
        <div className="text-3xl font-bold text-green-600 dark:text-green-400">
          {complete}<span className="text-lg text-gray-400 dark:text-gray-500"> / {total}</span>
        </div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-1">Profiles Complete</div>
        <div className="mt-2 w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
          <div
            className="bg-green-500 h-1.5 rounded-full transition-all"
            style={{ width: total > 0 ? `${(complete / total) * 100}%` : '0%' }}
          />
        </div>
      </div>

      <div className={`rounded-xl border p-4 text-center shadow-sm ${stale > 0 ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
        <div className={`text-3xl font-bold ${stale > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-gray-400 dark:text-gray-500'}`}>
          {stale}
        </div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-1">Stale (&gt;30 days)</div>
        {stale > 0 && (
          <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">Needs review</div>
        )}
      </div>

      <div className={`rounded-xl border p-4 text-center shadow-sm ${incomplete > 0 ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
        <div className={`text-3xl font-bold ${incomplete > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-gray-500'}`}>
          {incomplete}
        </div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-1">Incomplete</div>
        {incomplete > 0 && (
          <div className="text-xs text-red-600 dark:text-red-400 mt-1">Action required</div>
        )}
      </div>
    </div>
  )
}
