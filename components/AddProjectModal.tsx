"use client"
import { useState } from 'react'
import { ProjectStatus } from './types'

interface AddProjectModalProps {
  open: boolean
  onClose: () => void
  onCreate: (name: string, status: ProjectStatus) => Promise<void>
}

export default function AddProjectModal({ open, onClose, onCreate }: AddProjectModalProps) {
  const [name, setName] = useState('')
  const [status, setStatus] = useState<ProjectStatus>('Idea')
  const [isCreating, setIsCreating] = useState(false)

  if (!open) return null

  async function handleCreate() {
    const trimmedName = name.trim()
    if (!trimmedName || isCreating) return
    
    setIsCreating(true)
    try {
      await onCreate(trimmedName, status)
      setName('') // Only clear on success
      setStatus('Idea') // Reset status too
    } catch (error) {
      // Error is already handled by onCreate
    } finally {
      setIsCreating(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleCreate()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30" onClick={onClose}>
      <div className="atlas-card w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4 text-white">Add Project</h3>
        <div className="space-y-4">
          <div className="input-container">
            <input 
              value={name} 
              onChange={e => setName(e.target.value)} 
              onKeyDown={handleKeyDown}
              placeholder="Project name" 
              disabled={isCreating}
              autoFocus
            />
          </div>
          <div className="input-container">
            <select 
              value={status} 
              onChange={e => setStatus(e.target.value as ProjectStatus)}
              disabled={isCreating}
            >
              {(['Idea','Building','Launched','Paused'] as ProjectStatus[]).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button 
              onClick={onClose} 
              className="px-4 py-2 rounded-lg border border-white/20 text-white hover:bg-white/5 transition-smooth"
              disabled={isCreating}
            >
              Cancel
            </button>
            <button 
              onClick={handleCreate} 
              className="px-4 py-2 rounded-lg bg-coral text-white hover:shadow-[0_0_30px_rgba(255,88,88,0.5)] transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isCreating || !name.trim()}
            >
              {isCreating ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

