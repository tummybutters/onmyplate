"use client"
import { Project } from './types'

interface MobileProjectMenuProps {
  open: boolean
  onClose: () => void
  projects: Project[]
  selectedId: string
  onSelect: (id: string) => void
  onAdd: () => void
  onLogout?: () => Promise<void> | void
}

export default function MobileProjectMenu({ open, onClose, projects, selectedId, onSelect, onAdd, onLogout }: MobileProjectMenuProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 md:hidden" aria-modal>
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-card p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold">Projects</span>
          <button onClick={onClose} className="text-black/60">✕</button>
        </div>
        <nav className="space-y-1 overflow-auto" style={{ maxHeight: 'calc(100vh - 120px)' }}>
          {projects.map(p => (
            <button key={p.id} onClick={() => { onSelect(p.id); onClose() }}
              className={`w-full flex items-center gap-2 rounded-lg px-2 py-2 transition-smooth ${selectedId === p.id ? 'bg-black/5' : 'hover:bg-black/5'}`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${p.status === 'Launched' ? 'bg-emerald-500' : p.status === 'Building' ? 'bg-coral' : p.status === 'Paused' ? 'bg-gray-400' : 'bg-amber-400'}`} />
              <span className="text-sm truncate">{p.name}</span>
            </button>
          ))}
        </nav>
        <button onClick={() => { onClose(); onAdd() }} className="mt-3 w-full px-3 py-2 rounded-lg bg-coral text-white">Add Project</button>
        {onLogout ? (
          <button
            onClick={async () => {
              onClose()
              await onLogout()
            }}
            className="mt-2 w-full px-3 py-2 rounded-lg border border-black/10 text-sm font-medium text-black/70 hover:bg-black/5 transition-smooth"
          >
            Log out
          </button>
        ) : null}
      </div>
    </div>
  )
}
