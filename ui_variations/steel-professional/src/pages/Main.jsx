import Dashboard from '../components/Dashboard'

export default function Main({ facility, residents, auditLog, onAdd, onUpdate, onDelete, onImport, onRestore, onReset, onUpdateFacility, darkMode, toggleDark }) {
  return (
    <Dashboard
      facility={facility}
      residents={residents}
      auditLog={auditLog}
      onAdd={onAdd}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onImport={onImport}
      onRestore={onRestore}
      onReset={onReset}
      onUpdateFacility={onUpdateFacility}
      darkMode={darkMode}
      toggleDark={toggleDark}
    />
  )
}
