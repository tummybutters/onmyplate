"use client"
import { Project } from './types'
import Link from 'next/link'
import { LogOut } from 'lucide-react'

interface SidebarProps {
  projects: Project[]
  selectedId: string
  onSelect: (id: string) => void
  onOpenAdd: () => void
  onLogout?: () => void
}

export default function Sidebar({ projects, selectedId, onSelect, onOpenAdd, onLogout }: SidebarProps) {
  const isHomeSelected = !selectedId

  return (
    <aside className="sticky top-0 h-screen w-[220px] shrink-0 hidden md:flex flex-col gap-3 p-3">
      <div className="atlas-card p-3 flex items-center justify-between">
        <Link href="/home" className="font-semibold hover:opacity-90 transition-smooth">Atlas</Link>
        <span className="text-xs text-white/60">Projects</span>
      </div>

      <nav className="atlas-card p-2 overflow-auto flex-1">
        <Link
          href="/home"
          onClick={() => onSelect('')}
          className={`w-full flex items-center gap-2 rounded-lg px-2 py-2 transition-smooth ${isHomeSelected ? 'bg-white/10' : 'hover:bg-white/10'}`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-coral" />
          <span className="text-sm truncate">Home</span>
        </Link>
        <div className="my-1" />
        {projects.map(p => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={`w-full flex items-center gap-2 rounded-lg px-2 py-2 transition-smooth ${selectedId === p.id ? 'bg-white/10' : 'hover:bg-white/10'}`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${p.status === 'Launched' ? 'bg-emerald-500' : p.status === 'Building' ? 'bg-coral' : p.status === 'Paused' ? 'bg-gray-400' : 'bg-amber-400'}`} />
            <span className="text-sm truncate">{p.name}</span>
          </button>
        ))}
      </nav>

      <button onClick={onOpenAdd} className="atlas-card p-3 text-center text-sm font-medium hover:shadow-card transition-smooth bg-coral text-white">
        Add Project
      </button>

      {onLogout && (
        <button 
          onClick={onLogout} 
          className="atlas-card p-3 flex items-center justify-center gap-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-smooth"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      )}
    </aside>
  )
}
